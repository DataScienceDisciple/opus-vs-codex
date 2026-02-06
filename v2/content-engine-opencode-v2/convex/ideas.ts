import { v } from "convex/values";

import { mutation, query } from "./_generated/server";
import { ideaSourceTypeValidator, ideaStatusValidator, ideaStreamValidator } from "./validators";

const MIN_SCORE = 1;
const MAX_SCORE = 10;

const ideaSortValidator = v.union(
  v.literal("score_desc"),
  v.literal("score_asc"),
  v.literal("date_desc"),
  v.literal("date_asc"),
  v.literal("title_asc"),
);

function normalizeTags(tags: string[]) {
  return Array.from(
    new Set(
      tags
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0)
        .slice(0, 20),
    ),
  );
}

function assertScore(score: number) {
  if (score < MIN_SCORE || score > MAX_SCORE) {
    throw new Error("Score must be between 1 and 10.");
  }
}

export const listIdeas = query({
  args: {
    stream: v.optional(ideaStreamValidator),
    status: v.optional(ideaStatusValidator),
    sort: v.optional(ideaSortValidator),
  },
  handler: async (ctx, args) => {
    const db = ctx.db as any;
    let ideaQuery: any;

    if (args.status && args.stream) {
      ideaQuery = db
        .query("ideas")
        .withIndex("by_status_stream_score", (q: any) =>
          q.eq("status", args.status!).eq("stream", args.stream!),
        );
    } else if (args.status) {
      ideaQuery = db.query("ideas").withIndex("by_status", (q: any) => q.eq("status", args.status!));
    } else if (args.stream) {
      ideaQuery = db.query("ideas").withIndex("by_stream", (q: any) => q.eq("stream", args.stream!));
    } else {
      ideaQuery = db.query("ideas");
    }

    const ideas = await ideaQuery.collect();
    const sort = args.sort ?? "score_desc";

    if (sort === "score_desc") {
      ideas.sort((a: any, b: any) => b.score - a.score || b._creationTime - a._creationTime);
    } else if (sort === "score_asc") {
      ideas.sort((a: any, b: any) => a.score - b.score || b._creationTime - a._creationTime);
    } else if (sort === "date_desc") {
      ideas.sort((a: any, b: any) => b._creationTime - a._creationTime);
    } else if (sort === "date_asc") {
      ideas.sort((a: any, b: any) => a._creationTime - b._creationTime);
    } else {
      ideas.sort((a: any, b: any) => a.title.localeCompare(b.title));
    }

    return ideas;
  },
});

export const getIdeaById = query({
  args: {
    ideaId: v.id("ideas"),
  },
  handler: async (ctx, args) => {
    return ctx.db.get(args.ideaId);
  },
});

export const createIdea = mutation({
  args: {
    title: v.string(),
    summary: v.string(),
    sourceType: ideaSourceTypeValidator,
    sourceUrl: v.optional(v.string()),
    status: ideaStatusValidator,
    stream: ideaStreamValidator,
    score: v.number(),
    tags: v.array(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.title.trim()) {
      throw new Error("Title is required.");
    }

    assertScore(args.score);

    return ctx.db.insert("ideas", {
      ...args,
      title: args.title.trim(),
      summary: args.summary.trim(),
      sourceUrl: args.sourceUrl?.trim(),
      notes: args.notes?.trim(),
      tags: normalizeTags(args.tags),
    });
  },
});

export const updateIdea = mutation({
  args: {
    ideaId: v.id("ideas"),
    patch: v.object({
      title: v.optional(v.string()),
      summary: v.optional(v.string()),
      sourceType: v.optional(ideaSourceTypeValidator),
      sourceUrl: v.optional(v.string()),
      status: v.optional(ideaStatusValidator),
      stream: v.optional(ideaStreamValidator),
      score: v.optional(v.number()),
      tags: v.optional(v.array(v.string())),
      notes: v.optional(v.string()),
    }),
  },
  handler: async (ctx, args) => {
    const existingIdea = await ctx.db.get(args.ideaId);
    if (!existingIdea) {
      throw new Error("Idea not found.");
    }

    const patch: Record<string, unknown> = { ...args.patch };

    if (typeof patch.title === "string") {
      const title = patch.title.trim();
      if (!title) {
        throw new Error("Title is required.");
      }
      patch.title = title;
    }

    if (typeof patch.summary === "string") {
      patch.summary = patch.summary.trim();
    }

    if (typeof patch.sourceUrl === "string") {
      patch.sourceUrl = patch.sourceUrl.trim();
    }

    if (typeof patch.notes === "string") {
      patch.notes = patch.notes.trim();
    }

    if (typeof patch.score === "number") {
      assertScore(patch.score);
    }

    if (Array.isArray(patch.tags)) {
      patch.tags = normalizeTags(patch.tags);
    }

    await ctx.db.patch(args.ideaId, patch);
    return ctx.db.get(args.ideaId);
  },
});

export const moveIdeaStatus = mutation({
  args: {
    ideaId: v.id("ideas"),
    status: ideaStatusValidator,
  },
  handler: async (ctx, args) => {
    const existingIdea = await ctx.db.get(args.ideaId);
    if (!existingIdea) {
      throw new Error("Idea not found.");
    }

    await ctx.db.patch(args.ideaId, {
      status: args.status,
    });

    return ctx.db.get(args.ideaId);
  },
});

export const deleteIdea = mutation({
  args: {
    ideaId: v.id("ideas"),
  },
  handler: async (ctx, args) => {
    const existingIdea = await ctx.db.get(args.ideaId);
    if (!existingIdea) {
      throw new Error("Idea not found.");
    }

    await ctx.db.delete(args.ideaId);
  },
});
