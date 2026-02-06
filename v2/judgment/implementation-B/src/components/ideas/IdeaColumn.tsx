import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Doc } from "../../../convex/_generated/dataModel";
import IdeaCard from "./IdeaCard";

const columnMeta: Record<string, { label: string; color: string }> = {
  inbox: { label: "Inbox", color: "bg-text-muted" },
  considering: { label: "Considering", color: "bg-warning" },
  writing: { label: "Writing", color: "bg-primary" },
  published: { label: "Published", color: "bg-success" },
};

export default function IdeaColumn({
  status,
  ideas,
  onCardClick,
}: {
  status: string;
  ideas: Doc<"ideas">[];
  onCardClick: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const meta = columnMeta[status] || { label: status, color: "bg-text-muted" };

  return (
    <div
      className={`flex flex-col rounded-xl bg-surface border border-border min-w-[280px] w-[280px] shrink-0 transition-colors ${
        isOver ? "border-primary/50 bg-primary/5" : ""
      }`}
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
        <span className={`w-2 h-2 rounded-full ${meta.color}`} />
        <h2 className="text-sm font-semibold text-text">{meta.label}</h2>
        <span className="text-xs text-text-muted ml-auto">{ideas.length}</span>
      </div>
      <div
        ref={setNodeRef}
        className="flex flex-col gap-2 p-2 flex-1 overflow-y-auto min-h-[120px]"
      >
        <SortableContext
          items={ideas.map((i) => i._id)}
          strategy={verticalListSortingStrategy}
          id={status}
        >
          {ideas.map((idea) => (
            <IdeaCard
              key={idea._id}
              idea={idea}
              onClick={() => onCardClick(idea._id)}
            />
          ))}
        </SortableContext>
        {ideas.length === 0 && (
          <div className="flex items-center justify-center h-20 text-xs text-text-muted">
            Drop ideas here
          </div>
        )}
      </div>
    </div>
  );
}
