import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ideas: defineTable({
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
  })
    .index("by_status", ["status"])
    .index("by_stream", ["stream"])
    .index("by_score", ["score"]),

  sources: defineTable({
    name: v.string(),
    type: v.union(
      v.literal("x"),
      v.literal("youtube"),
      v.literal("hn"),
      v.literal("podcast")
    ),
    handle: v.string(),
    url: v.optional(v.string()),
    priority: v.union(
      v.literal("high"),
      v.literal("medium"),
      v.literal("low")
    ),
    category: v.optional(
      v.union(v.literal("quick_scan"), v.literal("deep_dive"))
    ),
    active: v.boolean(),
  })
    .index("by_type", ["type"])
    .index("by_priority", ["priority"])
    .index("by_active", ["active"]),

  published: defineTable({
    title: v.string(),
    platform: v.union(
      v.literal("medium"),
      v.literal("youtube"),
      v.literal("both")
    ),
    url: v.string(),
    publishedAt: v.number(),
    ideaId: v.optional(v.id("ideas")),
    metrics: v.optional(
      v.object({
        views: v.optional(v.number()),
        claps: v.optional(v.number()),
        comments: v.optional(v.number()),
      })
    ),
  })
    .index("by_platform", ["platform"])
    .index("by_publishedAt", ["publishedAt"]),
});
