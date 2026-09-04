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

    // ── Staff Accounts (Admin + Barbers) ──
    staff: defineTable({
      name: v.string(),
      email: v.string(),
      phone: v.optional(v.string()),
      role: v.union(v.literal("admin"), v.literal("barber")),
      passwordHash: v.string(),
      barberId: v.optional(v.id("barbers")),
      active: v.boolean(),
      createdAt: v.number(),
    })
      .index("by_email", ["email"])
      .index("by_role", ["role"])
      .index("by_active", ["active"]),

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
      avatarStorageId: v.optional(v.id("_storage")),
      active: v.boolean(),
      sortOrder: v.number(),
    }).index("by_active", ["active"]),

    // ── Barber Weekly Availability ──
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
      reference: v.string(),
      serviceId: v.id("services"),
      barberId: v.union(v.id("barbers"), v.literal("any")),
      assignedBarberId: v.optional(v.id("barbers")),
      date: v.string(),
      startTime: v.string(),
      endTime: v.string(),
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
      .index("by_customer_email", ["customerEmail"])
      .index("by_assigned_barber", ["assignedBarberId", "date"]),
  },
  { schemaValidation: false },
);

export default schema;
