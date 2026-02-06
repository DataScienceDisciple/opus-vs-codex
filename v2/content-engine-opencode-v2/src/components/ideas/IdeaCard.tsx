import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Hash, Lightbulb, PlaySquare, UserRoundPen } from "lucide-react";

import type { Idea } from "../../lib/types";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";

interface IdeaCardProps {
  idea: Idea;
  onOpen: (idea: Idea) => void;
}

function sourceIcon(sourceType: Idea["sourceType"]) {
  if (sourceType === "x") {
    return <Hash className="text-slate-300" size={14} />;
  }

  if (sourceType === "youtube") {
    return <PlaySquare className="text-red-300" size={14} />;
  }

  if (sourceType === "manual") {
    return <UserRoundPen className="text-sky-300" size={14} />;
  }

  return <Lightbulb className="text-orange-300" size={14} />;
}

function scoreVariant(score: number) {
  if (score >= 8) {
    return "success" as const;
  }

  if (score >= 5) {
    return "warning" as const;
  }

  return "default" as const;
}

export function IdeaCard({ idea, onOpen }: IdeaCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: idea._id,
    data: {
      ideaId: idea._id,
      status: idea.status,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.55 : 1,
  };

  return (
    <Card className="p-3" ref={setNodeRef} style={style}>
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
          {sourceIcon(idea.sourceType)}
          <span>{idea.sourceType}</span>
        </div>
        <button
          aria-label={`Drag ${idea.title}`}
          className="rounded p-1 text-slate-300 hover:bg-slate-700"
          type="button"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={16} />
        </button>
      </div>

      <button
        className="w-full text-left"
        type="button"
        onClick={() => onOpen(idea)}
      >
        <h3 className="line-clamp-2 text-sm font-semibold text-slate-100">{idea.title}</h3>
        <p className="mt-1 line-clamp-2 text-xs text-slate-400">{idea.summary || "No summary yet."}</p>
      </button>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Badge variant={scoreVariant(idea.score)}>Score {idea.score}</Badge>
        <Badge variant={idea.stream === "timely" ? "warning" : "info"}>{idea.stream}</Badge>
        {idea.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} variant="default">
            #{tag}
          </Badge>
        ))}
      </div>
    </Card>
  );
}
