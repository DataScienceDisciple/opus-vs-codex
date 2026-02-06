import type { DragEvent } from "react";
import type { Idea } from "@/types";
import type { Id } from "../../../convex/_generated/dataModel";
import { Badge } from "@/components/ui/Badge";
import {
  IDEA_SOURCE_LABELS,
  IDEA_STREAM_LABELS,
  type IdeaSourceType,
} from "@/lib/constants";

type IdeaCardProps = {
  idea: Idea;
  onOpen: (idea: Idea) => void;
};

function scoreVariant(score: number) {
  if (score >= 8) {
    return "success";
  }
  if (score >= 5) {
    return "warning";
  }
  return "default";
}

function streamVariant(stream: Idea["stream"]) {
  return stream === "timely" ? "warning" : "info";
}

export function IdeaCard({ idea, onOpen }: IdeaCardProps) {
  const handleDragStart = (event: DragEvent<HTMLElement>) => {
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("application/x-idea-id", idea._id as Id<"ideas">);
  };

  return (
    <article
      draggable
      onDragStart={handleDragStart}
      className="cursor-grab rounded-md border border-slate-700 bg-slate-900 p-3 shadow-card transition-transform duration-200 hover:-translate-y-0.5 hover:border-slate-500"
      aria-label={`Idea card: ${idea.title}`}
    >
      <button
        type="button"
        onClick={() => onOpen(idea)}
        className="w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashboard-primary"
        aria-label={`Open details for ${idea.title}`}
      >
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-sm font-semibold text-dashboard-text">{idea.title}</h3>
          <Badge variant="default" className="shrink-0">
            {IDEA_SOURCE_LABELS[idea.sourceType as IdeaSourceType]}
          </Badge>
        </div>

        <div className="mb-2 flex flex-wrap gap-2">
          <Badge variant={scoreVariant(idea.score)}>Score {idea.score}</Badge>
          <Badge variant={streamVariant(idea.stream)}>{IDEA_STREAM_LABELS[idea.stream]}</Badge>
        </div>

        {idea.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {idea.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="default" className="text-[11px]">
                #{tag}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-dashboard-muted">No tags</p>
        )}
      </button>
    </article>
  );
}
