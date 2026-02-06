import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";

const platform = v.union(
  v.literal("medium"),
  v.literal("youtube"),
  v.literal("both"),
);

const sortBy = v.union(v.literal("date"), v.literal("title"));

function validateRequired(value: string, label: string) {
  const normalized = value.trim();
  if (!normalized) {
    throw new ConvexError(`${label} cannot be empty`);
  }
  return normalized;
}

export const list = query({
  args: {
    search: v.optional(v.string()),
    platform: v.optional(platform),
    sort: v.optional(sortBy),
  },
  handler: async (ctx, args) => {
    const records = args.platform
      ? await ctx.db
          .query("published")
          .withIndex("by_platform", (q) => q.eq("platform", args.platform!))
          .collect()
      : await ctx.db.query("published").collect();

    const searchText = (args.search ?? "").trim().toLowerCase();
    const filtered = records.filter((record) =>
      record.title.toLowerCase().includes(searchText),
    );

    switch (args.sort ?? "date") {
      case "title":
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "date":
      default:
        filtered.sort((a, b) => b.publishedAt - a.publishedAt);
        break;
    }

    return filtered;
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    platform,
    url: v.string(),
    publishedAt: v.optional(v.number()),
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
    const publishedId = await ctx.db.insert("published", {
      title: validateRequired(args.title, "Title"),
      platform: args.platform,
      url: validateRequired(args.url, "URL"),
      publishedAt: args.publishedAt ?? Date.now(),
      ideaId: args.ideaId,
      metrics: args.metrics,
    });

    if (args.ideaId) {
      await ctx.db.patch(args.ideaId, { status: "published" });
    }

    return publishedId;
  },
});

export const update = mutation({
  args: {
    id: v.id("published"),
    title: v.optional(v.string()),
    platform: v.optional(platform),
    url: v.optional(v.string()),
    publishedAt: v.optional(v.number()),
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
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new ConvexError("Published record not found");
    }

    const patch: {
      title?: string;
      platform?: "medium" | "youtube" | "both";
      url?: string;
      publishedAt?: number;
      ideaId?: Id<"ideas">;
      metrics?: {
        views?: number;
        claps?: number;
        comments?: number;
      };
    } = {};

    if (args.title !== undefined) {
      patch.title = validateRequired(args.title, "Title");
    }
    if (args.platform !== undefined) {
      patch.platform = args.platform;
    }
    if (args.url !== undefined) {
      patch.url = validateRequired(args.url, "URL");
    }
    if (args.publishedAt !== undefined) {
      patch.publishedAt = args.publishedAt;
    }
    if (args.ideaId !== undefined) {
      patch.ideaId = args.ideaId;
    }
    if (args.metrics !== undefined) {
      patch.metrics = args.metrics;
    }

    await ctx.db.patch(args.id, patch);
    return await ctx.db.get(args.id);
  },
});

export const remove = mutation({
  args: { id: v.id("published") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return args.id;
  },
});
