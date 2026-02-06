import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("sources").collect();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    type: v.union(
      v.literal("x"),
      v.literal("youtube"),
      v.literal("hn"),
      v.literal("podcast")
    ),
    handle: v.string(),
    url: v.optional(v.string()),
    priority: v.union(
      v.literal("high"),
      v.literal("medium"),
      v.literal("low")
    ),
    category: v.optional(
      v.union(v.literal("quick_scan"), v.literal("deep_dive"))
    ),
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("sources", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("sources"),
    name: v.optional(v.string()),
    type: v.optional(
      v.union(
        v.literal("x"),
        v.literal("youtube"),
        v.literal("hn"),
        v.literal("podcast")
      )
    ),
    handle: v.optional(v.string()),
    url: v.optional(v.string()),
    priority: v.optional(
      v.union(v.literal("high"), v.literal("medium"), v.literal("low"))
    ),
    category: v.optional(
      v.union(v.literal("quick_scan"), v.literal("deep_dive"))
    ),
    active: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Source not found");
    const patch: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        patch[key] = value;
      }
    }
    if (Object.keys(patch).length > 0) {
      await ctx.db.patch(id, patch);
    }
  },
});

export const toggleActive = mutation({
  args: { id: v.id("sources") },
  handler: async (ctx, args) => {
    const source = await ctx.db.get(args.id);
    if (!source) throw new Error("Source not found");
    await ctx.db.patch(args.id, { active: !source.active });
  },
});

export const remove = mutation({
  args: { id: v.id("sources") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
