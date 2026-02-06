import { useDroppable } from "@dnd-kit/core";

import { IDEA_STATUS_LABELS } from "../../lib/constants";
import { cn } from "../../lib/cn";
import type { BoardIdeaStatus, Idea } from "../../lib/types";
import { IdeaCard } from "./IdeaCard";

interface IdeaColumnProps {
  status: BoardIdeaStatus;
  ideas: Idea[];
  onOpenIdea: (idea: Idea) => void;
}

export function IdeaColumn({ status, ideas, onOpenIdea }: IdeaColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: status });

  return (
    <section
      aria-label={`${IDEA_STATUS_LABELS[status]} ideas`}
      className={cn(
        "min-h-[240px] min-w-[280px] flex-1 rounded-lg border border-slate-700/70 bg-slate-900/60 p-3",
        isOver && "border-sky-400 bg-slate-800/80",
      )}
      ref={setNodeRef}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-200">{IDEA_STATUS_LABELS[status]}</h2>
        <span className="rounded bg-slate-700 px-2 py-0.5 text-xs text-slate-300">{ideas.length}</span>
      </div>

      <div className="space-y-2">
        {ideas.length === 0 ? (
          <p className="rounded-md border border-dashed border-slate-700 p-3 text-xs text-slate-500">
            Drop ideas here
          </p>
        ) : null}
        {ideas.map((idea) => (
          <IdeaCard key={idea._id} idea={idea} onOpen={onOpenIdea} />
        ))}
      </div>
    </section>
  );
}
