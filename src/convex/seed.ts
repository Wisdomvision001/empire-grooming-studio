import { mutation } from "./_generated/server";

/**
 * Seed the database with Empire Barber Studio's services, barbers, and
 * default availability. Safe to run multiple times — only inserts if the
 * tables are empty.
 */
export const seedAll = mutation({
  args: {},
  handler: async (ctx) => {
    // ── Services ──
    const existingServices = await ctx.db.query("services").collect();
    if (existingServices.length === 0) {
      const services = [
        { name: "Haircut", description: "Precision cut tailored to your style and face shape", price: 3000, durationMinutes: 30, active: true, sortOrder: 1 },
        { name: "Haircut & Beard", description: "Full haircut plus expert beard shaping and trim", price: 4000, durationMinutes: 45, active: true, sortOrder: 2 },
        { name: "Beard Trim", description: "Expert beard shaping, lining, and conditioning", price: 1500, durationMinutes: 20, active: true, sortOrder: 3 },
        { name: "Head Shave", description: "Clean head shave with hot towel and moisturizer", price: 2000, durationMinutes: 25, active: true, sortOrder: 4 },
        { name: "Kids Haircut", description: "Gentle haircut for children 12 and under", price: 2000, durationMinutes: 25, active: true, sortOrder: 5 },
        { name: "Hair Styling", description: "Professional styling, line-up, and finishing", price: 2500, durationMinutes: 20, active: true, sortOrder: 6 },
      ];
      for (const s of services) await ctx.db.insert("services", s);
    }

    // ── Barbers ──
    const existingBarbers = await ctx.db.query("barbers").collect();
    if (existingBarbers.length === 0) {
      const barbers = [
        { name: "Rob", specialty: "Fades & Precision Cuts", active: true, sortOrder: 1 },
        { name: "Danny", specialty: "Beard Sculpting & Design", active: true, sortOrder: 2 },
        { name: "Marcus", specialty: "Classic & Modern Styles", active: true, sortOrder: 3 },
      ];
      const barberIds: string[] = [];
      for (const b of barbers) {
        const id = await ctx.db.insert("barbers", b);
        barberIds.push(id);
      }

      // ── Default availability (Mon–Sat 9–6, Sun 8:30–1) ──
      const defaultSlots = [
        { day: 0, start: "08:30", end: "13:00" }, // Sunday
        { day: 1, start: "09:00", end: "18:00" }, // Monday
        { day: 2, start: "09:00", end: "18:00" }, // Tuesday
        { day: 3, start: "09:00", end: "18:00" }, // Wednesday
        { day: 4, start: "09:00", end: "18:00" }, // Thursday
        { day: 5, start: "09:00", end: "18:00" }, // Friday
        { day: 6, start: "09:00", end: "18:00" }, // Saturday
      ];

      for (const bid of barberIds) {
        await ctx.db.insert("barberAvailability", {
          barberId: bid as any,
          slots: defaultSlots,
        });
      }
    }

    return { ok: true };
  },
});
