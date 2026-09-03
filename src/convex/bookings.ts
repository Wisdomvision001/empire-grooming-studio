import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

/** Generate a human-readable reference like EB-20260903-A1B2. */
function generateReference(date: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `EB-${date.replace(/-/g, "")}-${suffix}`;
}

/** Create a new booking. Validates slot availability atomically. */
export const create = mutation({
  args: {
    serviceId: v.id("services"),
    barberId: v.union(v.id("barbers"), v.literal("any")),
    date: v.string(),
    startTime: v.string(),
    endTime: v.string(),
    customerName: v.string(),
    customerPhone: v.string(),
    customerEmail: v.string(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Verify service exists and is active
    const service = await ctx.db.get(args.serviceId);
    if (!service || !service.active) {
      throw new Error("Service not found or inactive");
    }

    // Check for conflicting bookings
    const existingBookings = await ctx.db
      .query("bookings")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .collect();

    const conflict = existingBookings.some((booking) => {
      if (booking.status === "cancelled") return false;
      const sameBarber =
        booking.barberId === args.barberId ||
        booking.barberId === "any" ||
        args.barberId === "any";
      if (!sameBarber) return false;
      return booking.startTime < args.endTime && booking.endTime > args.startTime;
    });

    if (conflict) {
      throw new Error("This time slot is no longer available. Please choose another.");
    }

    // Resolve barber name for "any" booking
    let resolvedBarberId = args.barberId;
    if (args.barberId === "any") {
      // Pick the first available barber for this slot
      const activeBarbers = await ctx.db
        .query("barbers")
        .withIndex("by_active", (q) => q.eq("active", true))
        .collect();

      for (const b of activeBarbers) {
        const bConflict = existingBookings.some((booking) => {
          if (booking.status === "cancelled") return false;
          const sameBarber = booking.barberId === b._id;
          if (!sameBarber) return false;
          return booking.startTime < args.endTime && booking.endTime > args.startTime;
        });
        if (!bConflict) {
          resolvedBarberId = b._id;
          break;
        }
      }
    }

    const reference = generateReference(args.date);

    const bookingId = await ctx.db.insert("bookings", {
      reference,
      serviceId: args.serviceId,
      barberId: resolvedBarberId,
      date: args.date,
      startTime: args.startTime,
      endTime: args.endTime,
      customerName: args.customerName,
      customerPhone: args.customerPhone,
      customerEmail: args.customerEmail,
      notes: args.notes,
      status: "confirmed",
      createdAt: Date.now(),
    });

    return { bookingId, reference };
  },
});

/** Cancel a booking by reference. */
export const cancel = mutation({
  args: { reference: v.string() },
  handler: async (ctx, args) => {
    const docs = await ctx.db
      .query("bookings")
      .withIndex("by_reference", (q) => q.eq("reference", args.reference))
      .collect();
    if (docs.length === 0) throw new Error("Booking not found");
    await ctx.db.patch(docs[0]._id, { status: "cancelled" });
  },
});

/** Cancel a booking by id (admin). */
export const cancelById = mutation({
  args: { id: v.id("bookings") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: "cancelled" });
  },
});

/** Update booking status (admin). */
export const updateStatus = mutation({
  args: {
    id: v.id("bookings"),
    status: v.union(
      v.literal("confirmed"),
      v.literal("completed"),
      v.literal("cancelled"),
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
  },
});

/** Look up a booking by reference (public — no auth needed). */
export const getByReference = query({
  args: { reference: v.string() },
  handler: async (ctx, args) => {
    const docs = await ctx.db
      .query("bookings")
      .withIndex("by_reference", (q) => q.eq("reference", args.reference))
      .collect();
    return docs.length > 0 ? docs[0] : null;
  },
});

/** Look up bookings by customer email. */
export const getByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("bookings")
      .withIndex("by_customer_email", (q) => q.eq("customerEmail", args.email))
      .collect();
  },
});

/** Admin: get today's appointments. */
export const getToday = query({
  args: {},
  handler: async (ctx) => {
    const today = new Date().toISOString().split("T")[0];
    return await ctx.db
      .query("bookings")
      .withIndex("by_date", (q) => q.eq("date", today))
      .collect();
  },
});

/** Admin: get upcoming appointments (from a given date onward). */
export const getUpcoming = query({
  args: { fromDate: v.string() },
  handler: async (ctx, args) => {
    const all = await ctx.db.query("bookings").collect();
    return all
      .filter((b) => b.date >= args.fromDate && b.status !== "cancelled")
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  },
});

/** Admin: get all bookings. */
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("bookings").collect();
  },
});
