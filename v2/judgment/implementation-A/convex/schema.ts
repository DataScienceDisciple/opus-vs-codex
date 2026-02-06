import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

import {
  ideaSourceTypeValidator,
  ideaStatusValidator,
  ideaStreamValidator,
  publishedPlatformValidator,
  sourceCategoryValidator,
  sourcePriorityValidator,
  sourceTypeValidator,
} from "./validators";

export default defineSchema({
  ideas: defineTable({
    title: v.string(),
    summary: v.string(),
    sourceType: ideaSourceTypeValidator,
    sourceUrl: v.optional(v.string()),
    status: ideaStatusValidator,
    stream: ideaStreamValidator,
    score: v.number(),
    tags: v.array(v.string()),
    notes: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_stream", ["stream"])
    .index("by_status_stream_score", ["status", "stream", "score"])
    .index("by_score", ["score"]),

  sources: defineTable({
    name: v.string(),
    type: sourceTypeValidator,
    handle: v.string(),
    url: v.optional(v.string()),
    priority: sourcePriorityValidator,
    category: v.optional(sourceCategoryValidator),
    active: v.boolean(),
  })
    .index("by_type", ["type"])
    .index("by_priority", ["priority"])
    .index("by_active", ["active"]),

  published: defineTable({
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
  })
    .index("by_publishedAt", ["publishedAt"])
    .index("by_platform", ["platform"]),
});
