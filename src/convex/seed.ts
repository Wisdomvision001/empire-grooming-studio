import { action } from "./_generated/server";
import { api } from "./_generated/api";

/** Seed initial admin staff account. Safe to run multiple times (skips if email exists). */
export const seedStaff = action({
  args: {},
  handler: async (ctx) => {
    // Check if admin already exists
    const existing = await ctx.runQuery(api.staff.getByEmail, {
      email: "admin@empirebarber.com",
    });
    if (existing) {
      return "Admin already seeded";
    }

    // Create admin account
    await ctx.runMutation(api.staff.create, {
      name: "Admin",
      email: "admin@empirebarber.com",
      role: "admin",
      password: "admin123",
    });

    return "Admin seeded: admin@empirebarber.com / admin123";
  },
});
