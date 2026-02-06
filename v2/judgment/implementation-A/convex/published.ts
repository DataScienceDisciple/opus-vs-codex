import { v } from "convex/values";

import { mutation, query } from "./_generated/server";
import { publishedPlatformValidator } from "./validators";

export const listPublished = query({
  args: {
    platform: v.optional(publishedPlatformValidator),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const db = ctx.db as any;
    let publishedQuery: any;

    if (args.platform) {
      publishedQuery = db
        .query("published")
        .withIndex("by_platform", (q: any) => q.eq("platform", args.platform!));
    } else {
      publishedQuery = db.query("published");
    }

    let items: any[] = await publishedQuery.collect();

    if (args.search?.trim()) {
      const searchTerm = args.search.trim().toLowerCase();
      items = items.filter((item: any) => item.title.toLowerCase().includes(searchTerm));
    }

    items.sort((a: any, b: any) => b.publishedAt - a.publishedAt);
    return items;
  },
});

export const createPublished = mutation({
  args: {
    title: v.string(),
    platform: publishedPlatformValidator,
    url: v.string(),
    publishedAt: v.number(),
    ideaId: v.optional(v.id("ideas")),
    metrics: v.optional(
      v.object({
        views: v.optional(v.number()),
        claps: v.optional(v.number()),
        comments: v.optional(v.number()),
      }),
    ),
  },
  handler: async (ctx, args) => {
    if (!args.title.trim()) {
      throw new Error("Title is required.");
    }

    if (!args.url.trim()) {
      throw new Error("URL is required.");
    }

    return ctx.db.insert("published", {
      ...args,
      title: args.title.trim(),
      url: args.url.trim(),
    });
  },
});
