import type { Doc, Id } from "../../convex/_generated/dataModel";

export type Idea = Doc<"ideas">;
export type Source = Doc<"sources">;
export type Published = Doc<"published">;

export type IdeaId = Id<"ideas">;
export type SourceId = Id<"sources">;

export type IdeaStatus = Idea["status"];
export type BoardIdeaStatus = Exclude<IdeaStatus, "rejected">;
export type IdeaSourceType = Idea["sourceType"];
export type IdeaStream = Idea["stream"];

export type SourceType = Source["type"];
export type SourcePriority = Source["priority"];
export type SourceCategory = NonNullable<Source["category"]>;

export type PublishedPlatform = Published["platform"];

export interface DashboardStats {
  totalIdeas: number;
  ideasByStatus: Record<IdeaStatus, number>;
  ideasAddedThisWeek: number;
  publishedThisMonth: number;
}
