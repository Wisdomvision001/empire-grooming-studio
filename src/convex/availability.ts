import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

/** Get availability for a specific barber. */
export const getForBarber = query({
  args: { barberId: v.id("barbers") },
  handler: async (ctx, args) => {
    const docs = await ctx.db
      .query("barberAvailability")
      .withIndex("by_barber", (q) => q.eq("barberId", args.barberId))
      .collect();
    return docs.length > 0 ? docs[0] : null;
  },
});

/** Get availability for all barbers. */
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("barberAvailability").collect();
  },
});

/** Set (upsert) availability for a barber. */
export const setAvailability = mutation({
  args: {
    barberId: v.id("barbers"),
    slots: v.array(
      v.object({
        day: v.number(),
        start: v.string(),
        end: v.string(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("barberAvailability")
      .withIndex("by_barber", (q) => q.eq("barberId", args.barberId))
      .collect();

    if (existing.length > 0) {
      await ctx.db.patch(existing[0]._id, { slots: args.slots });
    } else {
      await ctx.db.insert("barberAvailability", {
        barberId: args.barberId,
        slots: args.slots,
      });
    }
  },
});

/**
 * Compute available time slots for a given barber (or "any") on a specific date.
 * Accounts for existing bookings and the barber's weekly availability.
 */
export const getAvailableSlots = query({
  args: {
    barberId: v.union(v.id("barbers"), v.literal("any")),
    date: v.string(), // "YYYY-MM-DD"
    serviceDurationMinutes: v.number(),
  },
  handler: async (ctx, args) => {
    // Parse the date to get day of week
    const dateObj = new Date(args.date + "T12:00:00");
    const dayOfWeek = dateObj.getDay();

    // Get barbers to check
    let barberIds: Id<"barbers">[];
    if (args.barberId === "any") {
      const allBarbers = await ctx.db
        .query("barbers")
        .withIndex("by_active", (q) => q.eq("active", true))
        .collect();
      barberIds = allBarbers.map((b) => b._id);
    } else {
      barberIds = [args.barberId];
    }

    // Collect all availability docs for these barbers
    const availabilityDocs = await Promise.all(
      barberIds.map(async (bId) => {
        const docs = await ctx.db
          .query("barberAvailability")
          .withIndex("by_barber", (q) => q.eq("barberId", bId))
          .collect();
        return { barberId: bId, doc: docs.length > 0 ? docs[0] : null };
      }),
    );

    // Collect all existing bookings for this date and these barbers
    const existingBookings = await ctx.db
      .query("bookings")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .collect();

    // For each barber, generate possible slots from their availability
    const allSlots: Array<{
      time: string;
      barberId: Id<"barbers">;
      barberName: string;
    }> = [];

    for (const { barberId: bId, doc } of availabilityDocs) {
      if (!doc) continue;

      // Find the slot for this day of week
      const daySlots = doc.slots.filter((s) => s.day === dayOfWeek);
      if (daySlots.length === 0) continue;

      const barber = await ctx.db.get(bId);
      if (!barber || !barber.active) continue;

      for (const slot of daySlots) {
        // Generate 30-minute intervals within the availability window
        const [startH, startM] = slot.start.split(":").map(Number);
        const [endH, endM] = slot.end.split(":").map(Number);
        const startMinutes = startH * 60 + startM;
        const endMinutes = endH * 60 + endM;

        for (let m = startMinutes; m + args.serviceDurationMinutes <= endMinutes; m += 30) {
          const slotStart = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
          const slotEndMinutes = m + args.serviceDurationMinutes;
          const slotEnd = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, "0")}:${String(slotEndMinutes % 60).padStart(2, "0")}`;

          // Check if this slot overlaps with any existing booking for this barber
          const conflicts = existingBookings.some((booking) => {
            const sameBarber =
              booking.barberId === bId || booking.barberId === "any";
            if (!sameBarber) return false;
            // Check time overlap: booking.start < slotEnd && booking.end > slotStart
            return booking.startTime < slotEnd && booking.endTime > slotStart;
          });

          if (!conflicts) {
            allSlots.push({
              time: slotStart,
              barberId: bId,
              barberName: barber.name,
            });
          }
        }
      }
    }

    // Sort by time
    allSlots.sort((a, b) => a.time.localeCompare(b.time));

    // For "any barber" mode, deduplicate by time (keep first available)
    if (args.barberId === "any") {
      const seen = new Set<string>();
      return allSlots.filter((s) => {
        if (seen.has(s.time)) return false;
        seen.add(s.time);
        return true;
      });
    }

    return allSlots;
  },
});
