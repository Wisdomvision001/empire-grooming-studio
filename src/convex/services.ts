import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/** List all active services, ordered by sortOrder. */
export const listActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("services")
      .withIndex("by_active", (q) => q.eq("active", true))
      .collect();
  },
});

/** List all services (admin). */
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("services").collect();
  },
});

/** Get a single service by id. */
export const get = query({
  args: { id: v.id("services") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/** Create a new service (admin). */
export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    price: v.number(),
    durationMinutes: v.number(),
    active: v.boolean(),
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("services", args);
  },
});

/** Update a service (admin). */
export const update = mutation({
  args: {
    id: v.id("services"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    price: v.optional(v.number()),
    durationMinutes: v.optional(v.number()),
    active: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(fields)) {
      if (v !== undefined) cleaned[k] = v;
    }
    await ctx.db.patch(id, cleaned);
  },
});

/** Delete a service (admin). */
export const remove = mutation({
  args: { id: v.id("services") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
