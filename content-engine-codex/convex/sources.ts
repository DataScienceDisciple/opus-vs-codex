import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";

const sourceType = v.union(
  v.literal("x"),
  v.literal("youtube"),
  v.literal("hn"),
  v.literal("podcast"),
);

const sourcePriority = v.union(
  v.literal("high"),
  v.literal("medium"),
  v.literal("low"),
);

const sourceCategory = v.union(v.literal("quick_scan"), v.literal("deep_dive"));

const sourceSort = v.union(v.literal("name"), v.literal("type"), v.literal("priority"));

function validateRequired(value: string, label: string) {
  const normalized = value.trim();
  if (!normalized) {
    throw new ConvexError(`${label} cannot be empty`);
  }
  return normalized;
}

export const list = query({
  args: {
    type: v.optional(sourceType),
    priority: v.optional(sourcePriority),
    active: v.optional(v.boolean()),
    sort: v.optional(sourceSort),
  },
  handler: async (ctx, args) => {
    const sources = args.type
      ? await ctx.db
          .query("sources")
          .withIndex("by_type", (q) => q.eq("type", args.type!))
          .collect()
      : args.priority
        ? await ctx.db
            .query("sources")
            .withIndex("by_priority", (q) => q.eq("priority", args.priority!))
            .collect()
        : args.active !== undefined
          ? await ctx.db
              .query("sources")
              .withIndex("by_active", (q) => q.eq("active", args.active!))
              .collect()
          : await ctx.db.query("sources").collect();

    const filtered = sources.filter((source) => {
      if (args.type && source.type !== args.type) {
        return false;
      }
      if (args.priority && source.priority !== args.priority) {
        return false;
      }
      if (args.active !== undefined && source.active !== args.active) {
        return false;
      }
      return true;
    });

    const sortType = args.sort ?? "name";
    if (sortType === "name") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortType === "type") {
      filtered.sort((a, b) => a.type.localeCompare(b.type));
    } else {
      const rank = { high: 0, medium: 1, low: 2 };
      filtered.sort((a, b) => rank[a.priority] - rank[b.priority]);
    }

    return filtered;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    type: sourceType,
    handle: v.string(),
    url: v.optional(v.string()),
    priority: sourcePriority,
    category: v.optional(sourceCategory),
    active: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const sourceId = await ctx.db.insert("sources", {
      name: validateRequired(args.name, "Name"),
      type: args.type,
      handle: validateRequired(args.handle, "Handle"),
      url: args.url?.trim() || undefined,
      priority: args.priority,
      category: args.category,
      active: args.active ?? true,
    });

    return sourceId;
  },
});

export const update = mutation({
  args: {
    id: v.id("sources"),
    name: v.optional(v.string()),
    type: v.optional(sourceType),
    handle: v.optional(v.string()),
    url: v.optional(v.string()),
    priority: v.optional(sourcePriority),
    category: v.optional(sourceCategory),
    active: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new ConvexError("Source not found");
    }

    const patch: {
      name?: string;
      type?: "x" | "youtube" | "hn" | "podcast";
      handle?: string;
      url?: string;
      priority?: "high" | "medium" | "low";
      category?: "quick_scan" | "deep_dive";
      active?: boolean;
    } = {};

    if (args.name !== undefined) {
      patch.name = validateRequired(args.name, "Name");
    }
    if (args.type !== undefined) {
      patch.type = args.type;
    }
    if (args.handle !== undefined) {
      patch.handle = validateRequired(args.handle, "Handle");
    }
    if (args.url !== undefined) {
      patch.url = args.url.trim() || undefined;
    }
    if (args.priority !== undefined) {
      patch.priority = args.priority;
    }
    if (args.category !== undefined) {
      patch.category = args.category;
    }
    if (args.active !== undefined) {
      patch.active = args.active;
    }

    await ctx.db.patch(args.id, patch);
    return await ctx.db.get(args.id);
  },
});

export const toggleActive = mutation({
  args: {
    id: v.id("sources"),
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { active: args.active });
    return await ctx.db.get(args.id);
  },
});

export const remove = mutation({
  args: { id: v.id("sources") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return args.id;
  },
});

export const seedDemo = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("sources").take(1);
    if (existing.length > 0) {
      return { inserted: 0 };
    }

    const seeds: Array<{
      name: string;
      type: "x" | "youtube" | "hn" | "podcast";
      handle: string;
      url?: string;
      priority: "high" | "medium" | "low";
      category?: "quick_scan" | "deep_dive";
      active: boolean;
    }> = [
      {
        name: "Hacker News Front Page",
        type: "hn",
        handle: "hn/frontpage",
        url: "https://news.ycombinator.com",
        priority: "high",
        category: "quick_scan",
        active: true,
      },
      {
        name: "AI Engineering YouTube",
        type: "youtube",
        handle: "@aiengineering",
        priority: "medium",
        category: "deep_dive",
        active: true,
      },
      {
        name: "Product Founder Pods",
        type: "podcast",
        handle: "founder-pods",
        priority: "low",
        category: "deep_dive",
        active: false,
      },
    ];

    await Promise.all(seeds.map((seed) => ctx.db.insert("sources", seed)));
    return { inserted: seeds.length };
  },
});
