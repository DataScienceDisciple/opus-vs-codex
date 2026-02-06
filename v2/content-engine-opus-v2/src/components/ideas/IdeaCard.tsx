import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Doc } from "../../../convex/_generated/dataModel";
import Badge from "../ui/Badge";

const sourceIcons: Record<string, string> = {
  x: "𝕏",
  youtube: "▶",
  hn: "Y",
  manual: "✎",
};

function scoreBadgeColor(score: number): "green" | "yellow" | "gray" {
  if (score >= 8) return "green";
  if (score >= 5) return "yellow";
  return "gray";
}

export default function IdeaCard({
  idea,
  onClick,
  overlay,
}: {
  idea: Doc<"ideas">;
  onClick?: () => void;
  overlay?: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: idea._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={overlay ? undefined : setNodeRef}
      style={overlay ? undefined : style}
      {...(overlay ? {} : attributes)}
      {...(overlay ? {} : listeners)}
      onClick={onClick}
      className={`rounded-lg bg-card border border-border p-3 cursor-grab active:cursor-grabbing hover:bg-card-hover transition-colors ${
        overlay ? "shadow-xl ring-2 ring-primary/30" : ""
      }`}
      role="button"
      aria-label={`Idea: ${idea.title}`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm font-medium text-text leading-snug line-clamp-2">
          {idea.title}
        </h3>
        <Badge color={scoreBadgeColor(idea.score)}>{idea.score}</Badge>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-text-muted" title={idea.sourceType}>
          {sourceIcons[idea.sourceType]}
        </span>
        <Badge color={idea.stream === "timely" ? "orange" : "blue"}>
          {idea.stream}
        </Badge>
        {idea.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="text-xs text-text-muted bg-surface rounded px-1.5 py-0.5"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
