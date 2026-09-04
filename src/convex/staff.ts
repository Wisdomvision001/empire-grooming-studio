import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

// ── Helpers ──

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyPassword(
  password: string,
  hash: string,
): Promise<boolean> {
  const computed = await hashPassword(password);
  return computed === hash;
}

// ── Queries ──

/** List all staff members. Admin only. */
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    const staff = await ctx.db.query("staff").collect();
    return Promise.all(
      staff.map(async (s) => {
        const barber = s.barberId
          ? await ctx.db.get(s.barberId)
          : null;
        return {
          ...s,
          passwordHash: undefined, // never expose password hash
          barberName: barber?.name ?? null,
          barberSpecialty: barber?.specialty ?? null,
        };
      }),
    );
  },
});

/** Get current staff member by email (used after login). */
export const getByEmail = query({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const staff = await ctx.db
      .query("staff")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();
    if (!staff) return null;
    return {
      ...staff,
      passwordHash: undefined,
    };
  },
});

/** Get staff by ID. */
export const getById = query({
  args: { staffId: v.id("staff") },
  handler: async (ctx, args) => {
    const staff = await ctx.db.get(args.staffId);
    if (!staff) return null;
    return {
      ...staff,
      passwordHash: undefined,
    };
  },
});

/** Verify staff credentials. Returns staff record if valid. */
export const login = mutation({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const staff = await ctx.db
      .query("staff")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    if (!staff) {
      throw new Error("Invalid email or password");
    }

    if (!staff.active) {
      throw new Error("Account is deactivated. Contact the admin.");
    }

    const valid = await verifyPassword(args.password, staff.passwordHash);
    if (!valid) {
      throw new Error("Invalid email or password");
    }

    return {
      staffId: staff._id,
      name: staff.name,
      email: staff.email,
      role: staff.role,
      barberId: staff.barberId,
    };
  },
});

// ── Mutations ──

/** Admin creates a new staff member. */
export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    phone: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("barber")),
    password: v.string(),
    barberId: v.optional(v.id("barbers")),
  },
  handler: async (ctx, args) => {
    // Check email uniqueness
    const existing = await ctx.db
      .query("staff")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();
    if (existing) {
      throw new Error("A staff member with this email already exists");
    }

    const passwordHash = await hashPassword(args.password);

    const staffId = await ctx.db.insert("staff", {
      name: args.name,
      email: args.email,
      phone: args.phone,
      role: args.role,
      passwordHash,
      barberId: args.barberId,
      active: true,
      createdAt: Date.now(),
    });

    return staffId;
  },
});

/** Admin updates a staff member. */
export const update = mutation({
  args: {
    staffId: v.id("staff"),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    role: v.optional(v.union(v.literal("admin"), v.literal("barber"))),
    password: v.optional(v.string()),
    barberId: v.optional(v.union(v.id("barbers"), v.null())),
    active: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { staffId, password, ...updates } = args;

    // Check email uniqueness if changing
    if (updates.email) {
      const existing = await ctx.db
        .query("staff")
        .withIndex("by_email", (q) => q.eq("email", updates.email!))
        .unique();
      if (existing && existing._id !== staffId) {
        throw new Error("A staff member with this email already exists");
      }
    }

    const patch: Record<string, unknown> = { ...updates };
    if (password && password.trim() !== "") {
      patch.passwordHash = await hashPassword(password);
    }
    // Handle null barberId
    if ("barberId" in args && args.barberId === null) {
      patch.barberId = undefined;
    }
    delete patch.staffId;

    await ctx.db.patch(staffId, patch);
    return staffId;
  },
});

/** Admin deactivates a staff member. */
export const deactivate = mutation({
  args: { staffId: v.id("staff") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.staffId, { active: false });
  },
});

/** Admin activates a staff member. */
export const activate = mutation({
  args: { staffId: v.id("staff") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.staffId, { active: true });
  },
});

/** Admin deletes a staff member. */
export const remove = mutation({
  args: { staffId: v.id("staff") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.staffId);
  },
});
