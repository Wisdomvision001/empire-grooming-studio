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

/** Create a new booking. Validates slot availability atomically.
 *  When barberId is "any", auto-assigns an available active barber. */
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

    // Gather all existing bookings for this date
    const existingBookings = await ctx.db
      .query("bookings")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .collect();

    const activeBookings = existingBookings.filter(
      (b) => b.status !== "cancelled",
    );

    // Determine the actual barberId to assign
    let assignedBarberId: Id<"barbers"> | undefined;

    if (args.barberId === "any") {
      // Auto-assign: find first active barber with no conflict
      const activeBarbers = await ctx.db
        .query("barbers")
        .withIndex("by_active", (q) => q.eq("active", true))
        .collect();

      for (const barber of activeBarbers) {
        const hasConflict = activeBookings.some((booking) => {
          // Check against the barber's assigned barber ID (resolved or direct)
          const bookingBarber =
            booking.assignedBarberId ?? (booking.barberId !== "any" ? booking.barberId : null);
          if (bookingBarber !== barber._id) return false;
          return (
            booking.startTime < args.endTime && booking.endTime > args.startTime
          );
        });
        if (!hasConflict) {
          assignedBarberId = barber._id;
          break;
        }
      }

      if (!assignedBarberId) {
        throw new Error(
          "No barbers are available for this time slot. Please try another time.",
        );
      }
    } else {
      // Specific barber selected — verify no conflict
      const hasConflict = activeBookings.some((booking) => {
        const bookingBarber =
          booking.assignedBarberId ?? (booking.barberId !== "any" ? booking.barberId : null);
        if (bookingBarber !== args.barberId) return false;
        return (
          booking.startTime < args.endTime && booking.endTime > args.startTime
        );
      });
      if (hasConflict) {
        throw new Error(
          "This time slot is no longer available. Please choose another.",
        );
      }
      assignedBarberId = args.barberId;
    }

    const reference = generateReference(args.date);

    const bookingId = await ctx.db.insert("bookings", {
      reference,
      serviceId: args.serviceId,
      barberId: args.barberId,
      assignedBarberId,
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

/** Cancel a booking by id (admin/staff). */
export const cancelById = mutation({
  args: { id: v.id("bookings") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: "cancelled" });
  },
});

/** Update booking status (admin/staff). */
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
      .withIndex("by_customer_email", (q) =>
        q.eq("customerEmail", args.email),
      )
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
      .filter(
        (b) => b.date >= args.fromDate && b.status !== "cancelled",
      )
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.startTime.localeCompare(b.startTime),
      );
  },
});

/** Admin: get all bookings. */
export const getAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("bookings").collect();
  },
});

// ── Employee / Barber Queries ──

/** Employee: get today's bookings assigned to a specific barber. */
export const getTodayForBarber = query({
  args: { barberId: v.id("barbers") },
  handler: async (ctx, args) => {
    const today = new Date().toISOString().split("T")[0];
    const allToday = await ctx.db
      .query("bookings")
      .withIndex("by_date", (q) => q.eq("date", today))
      .collect();
    return allToday.filter((b) => {
      if (b.status === "cancelled") return false;
      // Match if assigned to this barber, or if barberId matches directly
      if (b.assignedBarberId === args.barberId) return true;
      if (b.barberId === args.barberId) return true;
      return false;
    });
  },
});

/** Employee: get upcoming bookings assigned to a specific barber. */
export const getUpcomingForBarber = query({
  args: {
    barberId: v.id("barbers"),
    fromDate: v.string(),
  },
  handler: async (ctx, args) => {
    const all = await ctx.db.query("bookings").collect();
    return all
      .filter((b) => {
        if (b.date < args.fromDate || b.status === "cancelled") return false;
        if (b.assignedBarberId === args.barberId) return true;
        if (b.barberId === args.barberId) return true;
        return false;
      })
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.startTime.localeCompare(b.startTime),
      );
  },
});
