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

/** Resolve a storage id into a URL for displaying a barber photo. */
export const getAvatarUrl = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

/** Issue a short-lived upload URL for a barber profile photo (admin). */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

/** Create a new barber (admin). */
export const create = mutation({
  args: {
    name: v.string(),
    specialty: v.string(),
    avatarUrl: v.optional(v.string()),
    avatarStorageId: v.optional(v.id("_storage")),
    active: v.boolean(),
    sortOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const { avatarStorageId, ...rest } = args;
    return await ctx.db.insert("barbers", { ...rest, avatarStorageId });
  },
});

/** Update a barber (admin). */
export const update = mutation({
  args: {
    id: v.id("barbers"),
    name: v.optional(v.string()),
    specialty: v.optional(v.string()),
    avatarUrl: v.optional(v.string()),
    avatarStorageId: v.optional(v.union(v.id("_storage"), v.null())),
    active: v.optional(v.boolean()),
    sortOrder: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, avatarStorageId, ...fields } = args;

    const cleaned: Record<string, unknown> = {};
    for (const [k, value] of Object.entries(fields)) {
      if (value !== undefined) cleaned[k] = value;
    }

    if (avatarStorageId !== undefined) {
      // Resolve the current barber first so replaced/removed photos can be
      // deleted from storage and don't accumulate as orphans.
      const current = await ctx.db.get(id);
      if (current?.avatarStorageId && current.avatarStorageId !== avatarStorageId) {
        await ctx.storage.delete(current.avatarStorageId);
      }
      // null means "remove photo" → patch with undefined, which deletes the
      // field from the document. A storage id sets/replaces the photo.
      cleaned.avatarStorageId = avatarStorageId ?? undefined;
      // The legacy string field is superseded by storage-backed photos.
      cleaned.avatarUrl = undefined;
    }

    await ctx.db.patch(id, cleaned);
  },
});

/** Delete a barber (admin). */
export const remove = mutation({
  args: { id: v.id("barbers") },
  handler: async (ctx, args) => {
    // Delete the stored profile photo so it doesn't linger as an orphan.
    const current = await ctx.db.get(args.id);
    if (current?.avatarStorageId) {
      await ctx.storage.delete(current.avatarStorageId);
    }
    await ctx.db.delete(args.id);
  },
});
