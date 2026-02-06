import { mutation, query } from "./_generated/server";
import { ConvexError, v } from "convex/values";
import type { Id } from "./_generated/dataModel";

const ideaSourceType = v.union(
  v.literal("x"),
  v.literal("youtube"),
  v.literal("hn"),
  v.literal("manual"),
);

const ideaStatus = v.union(
  v.literal("inbox"),
  v.literal("considering"),
  v.literal("writing"),
  v.literal("published"),
  v.literal("rejected"),
);

const ideaStream = v.union(v.literal("timely"), v.literal("evergreen"));

const sortBy = v.union(v.literal("score"), v.literal("date"), v.literal("title"));

const boardStatusOrder = [
  "inbox",
  "considering",
  "writing",
  "published",
] as const;

type IdeaBoardStatus = (typeof boardStatusOrder)[number];

type IdeaStatus =
  | "inbox"
  | "considering"
  | "writing"
  | "published"
  | "rejected";

function sanitizeTags(tags: string[]) {
  return Array.from(
    new Set(
      tags
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0)
        .slice(0, 20),
    ),
  );
}

function validateTitle(title: string) {
  const value = title.trim();
  if (!value) {
    throw new ConvexError("Title cannot be empty");
  }
  return value;
}

function validateScore(score: number) {
  if (score < 1 || score > 10) {
    throw new ConvexError("Score must be between 1 and 10");
  }
}

function getStartOfWeek(now: Date) {
  const day = now.getUTCDay();
  const mondayOffset = day === 0 ? 6 : day - 1;
  const weekStart = new Date(now);
  weekStart.setUTCHours(0, 0, 0, 0);
  weekStart.setUTCDate(weekStart.getUTCDate() - mondayOffset);
  return weekStart.getTime();
}

function getStartOfMonth(now: Date) {
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
}

function nextStatus(status: IdeaStatus): IdeaBoardStatus {
  const index = boardStatusOrder.indexOf(status as IdeaBoardStatus);
  if (index === -1) {
    return "inbox";
  }
  return boardStatusOrder[Math.min(index + 1, boardStatusOrder.length - 1)];
}

export const list = query({
  args: {
    status: v.optional(ideaStatus),
    stream: v.optional(ideaStream),
    sort: v.optional(sortBy),
  },
  handler: async (ctx, args) => {
    const ideas = args.status
      ? args.stream
        ? await ctx.db
            .query("ideas")
            .withIndex("by_status_stream", (q) =>
              q.eq("status", args.status!).eq("stream", args.stream!),
            )
            .collect()
        : await ctx.db
            .query("ideas")
            .withIndex("by_status", (q) => q.eq("status", args.status!))
            .collect()
      : args.stream
        ? await ctx.db
            .query("ideas")
            .withIndex("by_stream", (q) => q.eq("stream", args.stream!))
            .collect()
        : await ctx.db.query("ideas").collect();

    switch (args.sort ?? "score") {
      case "title":
        ideas.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "date":
        ideas.sort((a, b) => b._creationTime - a._creationTime);
        break;
      case "score":
      default:
        ideas.sort((a, b) => b.score - a.score || b._creationTime - a._creationTime);
    }

    return ideas;
  },
});

export const byId = query({
  args: { id: v.id("ideas") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    summary: v.string(),
    sourceType: ideaSourceType,
    sourceUrl: v.optional(v.string()),
    status: v.optional(ideaStatus),
    stream: ideaStream,
    score: v.number(),
    tags: v.array(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    validateScore(args.score);

    const ideaId = await ctx.db.insert("ideas", {
      title: validateTitle(args.title),
      summary: args.summary.trim(),
      sourceType: args.sourceType,
      sourceUrl: args.sourceUrl?.trim() || undefined,
      status: args.status ?? "inbox",
      stream: args.stream,
      score: args.score,
      tags: sanitizeTags(args.tags),
      notes: args.notes?.trim() || undefined,
    });

    return ideaId;
  },
});

export const update = mutation({
  args: {
    id: v.id("ideas"),
    title: v.optional(v.string()),
    summary: v.optional(v.string()),
    sourceType: v.optional(ideaSourceType),
    sourceUrl: v.optional(v.string()),
    status: v.optional(ideaStatus),
    stream: v.optional(ideaStream),
    score: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new ConvexError("Idea not found");
    }

    const patch: {
      title?: string;
      summary?: string;
      sourceType?: "x" | "youtube" | "hn" | "manual";
      sourceUrl?: string;
      status?: IdeaStatus;
      stream?: "timely" | "evergreen";
      score?: number;
      tags?: string[];
      notes?: string;
    } = {};

    if (args.title !== undefined) {
      patch.title = validateTitle(args.title);
    }
    if (args.summary !== undefined) {
      patch.summary = args.summary.trim();
    }
    if (args.sourceType !== undefined) {
      patch.sourceType = args.sourceType;
    }
    if (args.sourceUrl !== undefined) {
      patch.sourceUrl = args.sourceUrl.trim() || undefined;
    }
    if (args.status !== undefined) {
      patch.status = args.status;
    }
    if (args.stream !== undefined) {
      patch.stream = args.stream;
    }
    if (args.score !== undefined) {
      validateScore(args.score);
      patch.score = args.score;
    }
    if (args.tags !== undefined) {
      patch.tags = sanitizeTags(args.tags);
    }
    if (args.notes !== undefined) {
      patch.notes = args.notes.trim() || undefined;
    }

    await ctx.db.patch(args.id, patch);
    return await ctx.db.get(args.id);
  },
});

export const remove = mutation({
  args: { id: v.id("ideas") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return args.id;
  },
});

export const moveStatus = mutation({
  args: {
    id: v.id("ideas"),
    status: ideaStatus,
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status });
    return await ctx.db.get(args.id);
  },
});

export const moveToNextStatus = mutation({
  args: {
    id: v.id("ideas"),
  },
  handler: async (ctx, args) => {
    const idea = await ctx.db.get(args.id);
    if (!idea) {
      throw new ConvexError("Idea not found");
    }

    const status = nextStatus(idea.status);
    await ctx.db.patch(args.id, { status });
    return await ctx.db.get(args.id);
  },
});

export const tagSuggestions = query({
  args: { search: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const ideas = await ctx.db.query("ideas").collect();
    const queryText = (args.search ?? "").trim().toLowerCase();

    const suggestions = Array.from(
      new Set(
        ideas
          .flatMap((idea) => idea.tags)
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0)
          .filter((tag) => tag.toLowerCase().includes(queryText)),
      ),
    )
      .sort((a, b) => a.localeCompare(b))
      .slice(0, 20);

    return suggestions;
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const [ideas, monthPublished] = await Promise.all([
      ctx.db.query("ideas").collect(),
      ctx.db
        .query("published")
        .withIndex("by_publishedAt", (q) =>
          q.gte("publishedAt", getStartOfMonth(new Date())),
        )
        .collect(),
    ]);

    const statusCounts: Record<IdeaStatus, number> = {
      inbox: 0,
      considering: 0,
      writing: 0,
      published: 0,
      rejected: 0,
    };

    for (const idea of ideas) {
      statusCounts[idea.status] += 1;
    }

    const startOfWeek = getStartOfWeek(new Date());

    return {
      totalIdeas: ideas.length,
      statusCounts,
      ideasAddedThisWeek: ideas.filter((idea) => idea._creationTime >= startOfWeek)
        .length,
      publishedThisMonth: monthPublished.length,
    };
  },
});

export const seedDemo = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("ideas").take(1);
    if (existing.length > 0) {
      return { inserted: 0 };
    }

    const seeds: Array<{
      title: string;
      summary: string;
      sourceType: "x" | "youtube" | "hn" | "manual";
      stream: "timely" | "evergreen";
      score: number;
      status: IdeaStatus;
      tags: string[];
      notes?: string;
      sourceUrl?: string;
    }> = [
      {
        title: "Build an agent memory layer with retrieval",
        summary: "Explore lightweight memory systems for autonomous agents.",
        sourceType: "hn",
        stream: "evergreen",
        score: 9,
        status: "inbox",
        tags: ["agents", "architecture"],
        notes: "Compare vector DB and plain SQL approaches",
      },
      {
        title: "Why productized AI teams ship faster",
        summary: "Break down team design patterns that improve shipping velocity.",
        sourceType: "manual",
        stream: "evergreen",
        score: 7,
        status: "considering",
        tags: ["strategy", "teams"],
      },
      {
        title: "Convex workflows for content pipelines",
        summary: "Draft a practical walkthrough for realtime publishing workflows.",
        sourceType: "youtube",
        sourceUrl: "https://www.youtube.com/",
        stream: "timely",
        score: 8,
        status: "writing",
        tags: ["convex", "tutorial"],
      },
      {
        title: "State of AI coding tools this quarter",
        summary: "A roundup of coding tools and what changed this quarter.",
        sourceType: "x",
        sourceUrl: "https://x.com",
        stream: "timely",
        score: 6,
        status: "published",
        tags: ["tools", "market"],
      },
    ];

    const inserted = await Promise.all(
      seeds.map((seed) =>
        ctx.db.insert("ideas", {
          ...seed,
          tags: sanitizeTags(seed.tags),
        }),
      ),
    );

    const publishedIdea = inserted[3] as Id<"ideas">;

    await ctx.db.insert("published", {
      title: "State of AI coding tools this quarter",
      platform: "medium",
      url: "https://medium.com/",
      publishedAt: Date.now(),
      ideaId: publishedIdea,
      metrics: {
        views: 1200,
        claps: 64,
        comments: 12,
      },
    });

    return { inserted: inserted.length };
  },
});
