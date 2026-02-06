import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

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

const publishedPlatform = v.union(
  v.literal("medium"),
  v.literal("youtube"),
  v.literal("both"),
);

export default defineSchema({
  ideas: defineTable({
    title: v.string(),
    summary: v.string(),
    sourceType: ideaSourceType,
    sourceUrl: v.optional(v.string()),
    status: ideaStatus,
    stream: ideaStream,
    score: v.number(),
    tags: v.array(v.string()),
    notes: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_stream", ["stream"])
    .index("by_status_stream", ["status", "stream"])
    .index("by_sourceType", ["sourceType"])
    .index("by_score", ["score"]),

  sources: defineTable({
    name: v.string(),
    type: sourceType,
    handle: v.string(),
    url: v.optional(v.string()),
    priority: sourcePriority,
    category: v.optional(sourceCategory),
    active: v.boolean(),
  })
    .index("by_type", ["type"])
    .index("by_priority", ["priority"])
    .index("by_active", ["active"])
    .index("by_name", ["name"]),

  published: defineTable({
    title: v.string(),
    platform: publishedPlatform,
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
  })
    .index("by_platform", ["platform"])
    .index("by_publishedAt", ["publishedAt"])
    .index("by_ideaId", ["ideaId"]),
});
