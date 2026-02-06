import { v } from "convex/values";

export const ideaStatusValidator = v.union(
  v.literal("inbox"),
  v.literal("considering"),
  v.literal("writing"),
  v.literal("published"),
  v.literal("rejected"),
);

export const ideaSourceTypeValidator = v.union(
  v.literal("x"),
  v.literal("youtube"),
  v.literal("hn"),
  v.literal("manual"),
);

export const ideaStreamValidator = v.union(v.literal("timely"), v.literal("evergreen"));

export const sourceTypeValidator = v.union(
  v.literal("x"),
  v.literal("youtube"),
  v.literal("hn"),
  v.literal("podcast"),
);

export const sourcePriorityValidator = v.union(
  v.literal("high"),
  v.literal("medium"),
  v.literal("low"),
);

export const sourceCategoryValidator = v.union(v.literal("quick_scan"), v.literal("deep_dive"));

export const publishedPlatformValidator = v.union(
  v.literal("medium"),
  v.literal("youtube"),
  v.literal("both"),
);
