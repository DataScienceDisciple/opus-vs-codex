import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("ideas").collect();
  },
});

export const getById = query({
  args: { id: v.id("ideas") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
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
      v.literal("manual")
    ),
    sourceUrl: v.optional(v.string()),
    status: v.union(
      v.literal("inbox"),
      v.literal("considering"),
      v.literal("writing"),
      v.literal("published"),
      v.literal("rejected")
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
        v.literal("manual")
      )
    ),
    sourceUrl: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("inbox"),
        v.literal("considering"),
        v.literal("writing"),
        v.literal("published"),
        v.literal("rejected")
      )
    ),
    stream: v.optional(v.union(v.literal("timely"), v.literal("evergreen"))),
    score: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) throw new Error("Idea not found");
    // Only patch defined fields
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

export const updateStatus = mutation({
  args: {
    id: v.id("ideas"),
    status: v.union(
      v.literal("inbox"),
      v.literal("considering"),
      v.literal("writing"),
      v.literal("published"),
      v.literal("rejected")
    ),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) throw new Error("Idea not found");
    await ctx.db.patch(args.id, { status: args.status });
  },
});

export const remove = mutation({
  args: { id: v.id("ideas") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const allTags = query({
  args: {},
  handler: async (ctx) => {
    const ideas = await ctx.db.query("ideas").collect();
    const tagSet = new Set<string>();
    for (const idea of ideas) {
      for (const tag of idea.tags) {
        tagSet.add(tag);
      }
    }
    return Array.from(tagSet).sort();
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const ideas = await ctx.db.query("ideas").collect();
    const now = Date.now();
    const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const oneMonthAgo = now - 30 * 24 * 60 * 60 * 1000;

    const byStatus: Record<string, number> = {};
    let addedThisWeek = 0;

    for (const idea of ideas) {
      byStatus[idea.status] = (byStatus[idea.status] || 0) + 1;
      if (idea._creationTime >= oneWeekAgo) {
        addedThisWeek++;
      }
    }

    const published = await ctx.db.query("published").collect();
    let publishedThisMonth = 0;
    for (const pub of published) {
      if (pub.publishedAt >= oneMonthAgo) {
        publishedThisMonth++;
      }
    }

    return {
      total: ideas.length,
      byStatus,
      addedThisWeek,
      publishedThisMonth,
    };
  },
});
