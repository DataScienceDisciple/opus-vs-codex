import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("ideas").collect();
  },
});

export const get = query({
  args: { id: v.id("ideas") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const ideas = await ctx.db.query("ideas").collect();
    const published = await ctx.db.query("published").collect();

    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const monthAgo = now - 30 * 24 * 60 * 60 * 1000;

    const byStatus = { inbox: 0, considering: 0, writing: 0, published: 0, rejected: 0 };
    let addedThisWeek = 0;

    for (const idea of ideas) {
      byStatus[idea.status]++;
      if (idea._creationTime >= weekAgo) {
        addedThisWeek++;
      }
    }

    const publishedThisMonth = published.filter(
      (p) => p.publishedAt >= monthAgo,
    ).length;

    return {
      total: ideas.length,
      byStatus,
      addedThisWeek,
      publishedThisMonth,
    };
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    summary: v.string(),
    sourceType: v.union(
      v.literal("x"),
      v.literal("youtube"),
      v.literal("hn"),
      v.literal("manual"),
    ),
    sourceUrl: v.optional(v.string()),
    status: v.union(
      v.literal("inbox"),
      v.literal("considering"),
      v.literal("writing"),
      v.literal("published"),
      v.literal("rejected"),
    ),
    stream: v.union(v.literal("timely"), v.literal("evergreen")),
    score: v.number(),
    tags: v.array(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("ideas", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("ideas"),
    title: v.optional(v.string()),
    summary: v.optional(v.string()),
    sourceType: v.optional(
      v.union(
        v.literal("x"),
        v.literal("youtube"),
        v.literal("hn"),
        v.literal("manual"),
      ),
    ),
    sourceUrl: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("inbox"),
        v.literal("considering"),
        v.literal("writing"),
        v.literal("published"),
        v.literal("rejected"),
      ),
    ),
    stream: v.optional(v.union(v.literal("timely"), v.literal("evergreen"))),
    score: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        updates[key] = value;
      }
    }
    if (Object.keys(updates).length > 0) {
      await ctx.db.patch(id, updates);
    }
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("ideas"),
    status: v.union(
      v.literal("inbox"),
      v.literal("considering"),
      v.literal("writing"),
      v.literal("published"),
      v.literal("rejected"),
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
  },
});

export const remove = mutation({
  args: { id: v.id("ideas") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
