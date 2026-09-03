import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    ...authTables,

    users: defineTable({
      name: v.optional(v.string()),
      image: v.optional(v.string()),
      email: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      role: v.optional(roleValidator),
    }).index("email", ["email"]),

    // ── Grooming Services ──
    services: defineTable({
      name: v.string(),
      description: v.string(),
      price: v.number(), // in cents
      durationMinutes: v.number(),
      active: v.boolean(),
      sortOrder: v.number(),
    }).index("by_active", ["active"]),

    // ── Barbers ──
    barbers: defineTable({
      name: v.string(),
      specialty: v.string(),
      avatarUrl: v.optional(v.string()),
      active: v.boolean(),
      sortOrder: v.number(),
    }).index("by_active", ["active"]),

    // ── Barber Weekly Availability ──
    // Each doc represents one barber's recurring weekly schedule.
    // `slots` is an array of { day: 0-6 (Sun-Sat), start: "09:00", end: "18:00" }
    barberAvailability: defineTable({
      barberId: v.id("barbers"),
      slots: v.array(
        v.object({
          day: v.number(), // 0=Sun, 6=Sat
          start: v.string(), // "HH:MM"
          end: v.string(),   // "HH:MM"
        }),
      ),
    }).index("by_barber", ["barberId"]),

    // ── Appointments / Bookings ──
    bookings: defineTable({
      reference: v.string(), // human-readable ref like "EB-20260903-A1B2"
      serviceId: v.id("services"),
      barberId: v.union(v.id("barbers"), v.literal("any")),
      date: v.string(),      // "YYYY-MM-DD"
      startTime: v.string(),  // "HH:MM"
      endTime: v.string(),    // "HH:MM"
      customerName: v.string(),
      customerPhone: v.string(),
      customerEmail: v.string(),
      notes: v.optional(v.string()),
      status: v.union(
        v.literal("confirmed"),
        v.literal("completed"),
        v.literal("cancelled"),
      ),
      createdAt: v.number(),
    })
      .index("by_date", ["date"])
      .index("by_barber_date", ["barberId", "date"])
      .index("by_reference", ["reference"])
      .index("by_status", ["status"])
      .index("by_customer_email", ["customerEmail"]),
  },
  { schemaValidation: false },
);

export default schema;
