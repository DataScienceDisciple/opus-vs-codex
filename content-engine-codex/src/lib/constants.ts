export const IDEA_SOURCE_TYPES = ["x", "youtube", "hn", "manual"] as const;
export const IDEA_STATUSES = [
  "inbox",
  "considering",
  "writing",
  "published",
  "rejected",
] as const;
export const IDEA_BOARD_STATUSES = [
  "inbox",
  "considering",
  "writing",
  "published",
] as const;
export const IDEA_STREAMS = ["timely", "evergreen"] as const;
export const SOURCE_TYPES = ["x", "youtube", "hn", "podcast"] as const;
export const SOURCE_PRIORITIES = ["high", "medium", "low"] as const;
export const SOURCE_CATEGORIES = ["quick_scan", "deep_dive"] as const;
export const PUBLISHED_PLATFORMS = ["medium", "youtube", "both"] as const;

export type IdeaSourceType = (typeof IDEA_SOURCE_TYPES)[number];
export type IdeaStatus = (typeof IDEA_STATUSES)[number];
export type IdeaBoardStatus = (typeof IDEA_BOARD_STATUSES)[number];
export type IdeaStream = (typeof IDEA_STREAMS)[number];
export type SourceType = (typeof SOURCE_TYPES)[number];
export type SourcePriority = (typeof SOURCE_PRIORITIES)[number];
export type SourceCategory = (typeof SOURCE_CATEGORIES)[number];
export type PublishedPlatform = (typeof PUBLISHED_PLATFORMS)[number];

export const IDEA_STATUS_LABELS: Record<IdeaStatus, string> = {
  inbox: "Inbox",
  considering: "Considering",
  writing: "Writing",
  published: "Published",
  rejected: "Rejected",
};

export const IDEA_STREAM_LABELS: Record<IdeaStream, string> = {
  timely: "Timely",
  evergreen: "Evergreen",
};

export const IDEA_SOURCE_LABELS: Record<IdeaSourceType, string> = {
  x: "X",
  youtube: "YouTube",
  hn: "Hacker News",
  manual: "Manual",
};

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  x: "X",
  youtube: "YouTube",
  hn: "Hacker News",
  podcast: "Podcast",
};

export const SOURCE_PRIORITY_LABELS: Record<SourcePriority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const SOURCE_CATEGORY_LABELS: Record<SourceCategory, string> = {
  quick_scan: "Quick Scan",
  deep_dive: "Deep Dive",
};

export const PUBLISHED_PLATFORM_LABELS: Record<PublishedPlatform, string> = {
  medium: "Medium",
  youtube: "YouTube",
  both: "Both",
};

export const NEXT_IDEA_STATUSES: IdeaBoardStatus[] = [
  "inbox",
  "considering",
  "writing",
  "published",
];
