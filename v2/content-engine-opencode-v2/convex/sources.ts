import { v } from "convex/values";

import { mutation, query } from "./_generated/server";
import { sourceCategoryValidator, sourcePriorityValidator, sourceTypeValidator } from "./validators";

export const listSources = query({
  args: {
    type: v.optional(sourceTypeValidator),
    priority: v.optional(sourcePriorityValidator),
    active: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const db = ctx.db as any;
    let sourceQuery: any;

    if (args.type) {
      sourceQuery = db.query("sources").withIndex("by_type", (q: any) => q.eq("type", args.type!));
    } else if (args.priority) {
      sourceQuery = db
        .query("sources")
        .withIndex("by_priority", (q: any) => q.eq("priority", args.priority!));
    } else if (args.active !== undefined) {
      sourceQuery = db.query("sources").withIndex("by_active", (q: any) => q.eq("active", args.active!));
    } else {
      sourceQuery = db.query("sources");
    }

    let sources: any[] = await sourceQuery.collect();

    if (args.type) {
      sources = sources.filter((source: any) => source.type === args.type);
    }

    if (args.priority) {
      sources = sources.filter((source: any) => source.priority === args.priority);
    }

    if (args.active !== undefined) {
      sources = sources.filter((source: any) => source.active === args.active);
    }

    sources.sort((a: any, b: any) => a.name.localeCompare(b.name));
    return sources;
  },
});

export const createSource = mutation({
  args: {
    name: v.string(),
    type: sourceTypeValidator,
    handle: v.string(),
    url: v.optional(v.string()),
    priority: sourcePriorityValidator,
    category: v.optional(sourceCategoryValidator),
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (!args.name.trim()) {
      throw new Error("Name is required.");
    }

    if (!args.handle.trim()) {
      throw new Error("Handle is required.");
    }

    return ctx.db.insert("sources", {
      ...args,
      name: args.name.trim(),
      handle: args.handle.trim(),
      url: args.url?.trim(),
    });
  },
});

export const updateSource = mutation({
  args: {
    sourceId: v.id("sources"),
    patch: v.object({
      name: v.optional(v.string()),
      type: v.optional(sourceTypeValidator),
      handle: v.optional(v.string()),
      url: v.optional(v.string()),
      priority: v.optional(sourcePriorityValidator),
      category: v.optional(sourceCategoryValidator),
      active: v.optional(v.boolean()),
    }),
  },
  handler: async (ctx, args) => {
    const existingSource = await ctx.db.get(args.sourceId);
    if (!existingSource) {
      throw new Error("Source not found.");
    }

    const patch: Record<string, unknown> = { ...args.patch };

    if (typeof patch.name === "string") {
      const name = patch.name.trim();
      if (!name) {
        throw new Error("Name is required.");
      }
      patch.name = name;
    }

    if (typeof patch.handle === "string") {
      const handle = patch.handle.trim();
      if (!handle) {
        throw new Error("Handle is required.");
      }
      patch.handle = handle;
    }

    if (typeof patch.url === "string") {
      patch.url = patch.url.trim();
    }

    await ctx.db.patch(args.sourceId, patch);
    return ctx.db.get(args.sourceId);
  },
});

export const toggleSourceActive = mutation({
  args: {
    sourceId: v.id("sources"),
    active: v.boolean(),
  },
  handler: async (ctx, args) => {
    const existingSource = await ctx.db.get(args.sourceId);
    if (!existingSource) {
      throw new Error("Source not found.");
    }

    await ctx.db.patch(args.sourceId, {
      active: args.active,
    });

    return ctx.db.get(args.sourceId);
  },
});

export const deleteSource = mutation({
  args: {
    sourceId: v.id("sources"),
  },
  handler: async (ctx, args) => {
    const existingSource = await ctx.db.get(args.sourceId);
    if (!existingSource) {
      throw new Error("Source not found.");
    }

    await ctx.db.delete(args.sourceId);
  },
});
