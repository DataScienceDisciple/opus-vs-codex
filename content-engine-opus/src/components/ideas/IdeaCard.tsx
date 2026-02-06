import { Doc } from "../../../convex/_generated/dataModel";
import Badge from "../ui/Badge";
import SourceIcon from "../ui/SourceIcon";

interface IdeaCardProps {
  idea: Doc<"ideas">;
  onClick: () => void;
  dragHandleProps?: Record<string, unknown>;
  style?: React.CSSProperties;
  isDragging?: boolean;
}

function scoreColor(score: number): "green" | "yellow" | "slate" {
  if (score >= 8) return "green";
  if (score >= 5) return "yellow";
  return "slate";
}

export default function IdeaCard({
  idea,
  onClick,
  style,
  isDragging,
}: IdeaCardProps) {
  return (
    <div
      onClick={onClick}
      style={style}
      className={`bg-slate-800 rounded-lg p-3 cursor-pointer border border-slate-700/50 hover:border-slate-600 transition-all duration-200 ${
        isDragging ? "opacity-50 shadow-2xl scale-105" : "hover:shadow-lg"
      }`}
      role="button"
      tabIndex={0}
      aria-label={`Idea: ${idea.title}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="text-sm font-medium text-slate-100 line-clamp-2 flex-1">
          {idea.title}
        </h3>
        <Badge color={scoreColor(idea.score)}>{idea.score}</Badge>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-slate-400">
          <SourceIcon type={idea.sourceType} className="w-3.5 h-3.5" />
        </span>

        <Badge color={idea.stream === "timely" ? "orange" : "blue"}>
          {idea.stream}
        </Badge>

        {idea.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} color="slate">
            {tag}
          </Badge>
        ))}
      </div>
    </div>
  );
}
