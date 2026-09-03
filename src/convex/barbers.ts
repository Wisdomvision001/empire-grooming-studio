import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/** List all active barbers. */
export const listActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("barbers")
      .withIndex("by_active", (q) => q.eq("active", true))
      .collect();
  },
});

/** List all barbers (admin). */
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("barbers").collect();
  },
});

/** Get a single barber by id. */
export const get = query({
  args: { id: v.id("barbers") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

/** Create a new barber (admin). */
export const create = mutation({
  args: {
    name: v.string(),
    specialty: v.string(),
    avatarUrl: v.optional(v.string()),
    active: v.boolean(),
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("barbers", args);
  },
});

/** Update a barber (admin). */
export const update = mutation({
  args: {
    id: v.id("barbers"),
    name: v.optional(v.string()),
    specialty: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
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

/** Delete a barber (admin). */
export const remove = mutation({
  args: { id: v.id("barbers") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
