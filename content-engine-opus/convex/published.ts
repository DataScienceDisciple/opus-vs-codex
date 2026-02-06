import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("published")
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    platform: v.union(
      v.literal("medium"),
      v.literal("youtube"),
      v.literal("both")
    ),
    url: v.string(),
    publishedAt: v.number(),
    ideaId: v.optional(v.id("ideas")),
    metrics: v.optional(
      v.object({
        views: v.optional(v.number()),
        claps: v.optional(v.number()),
        comments: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("published", args);
  },
});

export const remove = mutation({
  args: { id: v.id("published") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
