import type {
  BoardIdeaStatus,
  IdeaSourceType,
  IdeaStatus,
  IdeaStream,
  SourcePriority,
  SourceType,
} from "./types";

export const BOARD_STATUSES: BoardIdeaStatus[] = [
  "inbox",
  "considering",
  "writing",
  "published",
];

export const ALL_IDEA_STATUSES: IdeaStatus[] = [
  "inbox",
  "considering",
  "writing",
  "published",
  "rejected",
];

export const IDEA_STATUS_LABELS: Record<IdeaStatus, string> = {
  inbox: "Inbox",
  considering: "Considering",
  writing: "Writing",
  published: "Published",
  rejected: "Rejected",
};

export const IDEA_SOURCE_TYPES: IdeaSourceType[] = ["x", "youtube", "hn", "manual"];

export const IDEA_STREAMS: IdeaStream[] = ["timely", "evergreen"];

export const SOURCE_TYPES: SourceType[] = ["x", "youtube", "hn", "podcast"];

export const SOURCE_PRIORITIES: SourcePriority[] = ["high", "medium", "low"];

export const NEXT_STATUS: Partial<Record<IdeaStatus, IdeaStatus>> = {
  inbox: "considering",
  considering: "writing",
  writing: "published",
};

export function isIdeaStatus(value: string): value is IdeaStatus {
  return ALL_IDEA_STATUSES.includes(value as IdeaStatus);
}
