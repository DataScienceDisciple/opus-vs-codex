import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const existingSourceNames = query({
  args: {},
  handler: async (ctx) => {
    const sources = await ctx.db.query("sources").collect();
    return new Set(sources.map((s) => s.name));
  },
});

export const existingIdeaTitles = query({
  args: {},
  handler: async (ctx) => {
    const ideas = await ctx.db.query("ideas").collect();
    return ideas.map((i) => i.title);
  },
});

export const bulkInsertSources = mutation({
  args: {
    sources: v.array(
      v.object({
        name: v.string(),
        type: v.union(
          v.literal("x"),
          v.literal("youtube"),
          v.literal("hn"),
          v.literal("podcast"),
        ),
        handle: v.string(),
        url: v.optional(v.string()),
        priority: v.union(
          v.literal("high"),
          v.literal("medium"),
          v.literal("low"),
        ),
        category: v.optional(
          v.union(v.literal("quick_scan"), v.literal("deep_dive")),
        ),
        active: v.boolean(),
      }),
    ),
  },
  handler: async (ctx, args) => {
    let inserted = 0;
    let skipped = 0;
    const existing = await ctx.db.query("sources").collect();
    const existingNames = new Set(existing.map((s) => s.name));

    for (const source of args.sources) {
      if (existingNames.has(source.name)) {
        skipped++;
        continue;
      }
      await ctx.db.insert("sources", source);
      inserted++;
    }
    return { inserted, skipped };
  },
});

export const bulkInsertIdeas = mutation({
  args: {
    ideas: v.array(
      v.object({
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
      }),
    ),
  },
  handler: async (ctx, args) => {
    let inserted = 0;
    let skipped = 0;
    const existing = await ctx.db.query("ideas").collect();
    const existingTitles = new Set(existing.map((i) => i.title));

    for (const idea of args.ideas) {
      if (existingTitles.has(idea.title)) {
        skipped++;
        continue;
      }
      await ctx.db.insert("ideas", idea);
      inserted++;
    }
    return { inserted, skipped };
  },
});
