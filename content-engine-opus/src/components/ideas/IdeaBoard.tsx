import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc, Id } from "../../../convex/_generated/dataModel";
import {
  DndContext,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import { useDroppable } from "@dnd-kit/core";
import { useDraggable } from "@dnd-kit/core";
import IdeaCard from "./IdeaCard";
import IdeaFilters from "./IdeaFilters";
import IdeaModal from "./IdeaModal";
import CreateIdeaModal from "./CreateIdeaModal";
import Button from "../ui/Button";

const COLUMNS = [
  { id: "inbox", label: "Inbox", color: "bg-sky-500" },
  { id: "considering", label: "Considering", color: "bg-yellow-500" },
  { id: "writing", label: "Writing", color: "bg-orange-500" },
  { id: "published", label: "Published", color: "bg-green-500" },
] as const;

type ColumnStatus = (typeof COLUMNS)[number]["id"];

function DraggableCard({
  idea,
  onClick,
}: {
  idea: Doc<"ideas">;
  onClick: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: idea._id,
      data: { idea },
    });

  const style: React.CSSProperties = transform
    ? {
        transform: `translate(${transform.x}px, ${transform.y}px)`,
        zIndex: isDragging ? 50 : undefined,
      }
    : {};

  return (
    <div ref={setNodeRef} {...listeners} {...attributes} style={style}>
      <IdeaCard idea={idea} onClick={onClick} isDragging={isDragging} />
    </div>
  );
}

function DroppableColumn({
  status,
  label,
  color,
  ideas,
  onCardClick,
}: {
  status: string;
  label: string;
  color: string;
  ideas: Doc<"ideas">[];
  onCardClick: (id: Id<"ideas">) => void;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 min-w-[280px] max-w-[350px] flex flex-col rounded-xl transition-colors duration-200 ${
        isOver ? "bg-slate-700/30 ring-2 ring-sky-500/30" : ""
      }`}
    >
      <div className="flex items-center gap-2 px-3 py-2.5 mb-2">
        <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
        <h2 className="text-sm font-semibold text-slate-300">{label}</h2>
        <span className="text-xs text-slate-500 ml-auto">{ideas.length}</span>
      </div>

      <div className="flex-1 space-y-2 px-2 pb-2 min-h-[200px]">
        {ideas.length === 0 && (
          <div className="text-center py-8 text-slate-600 text-sm">
            No ideas
          </div>
        )}
        {ideas.map((idea) => (
          <DraggableCard
            key={idea._id}
            idea={idea}
            onClick={() => onCardClick(idea._id)}
          />
        ))}
      </div>
    </div>
  );
}

export default function IdeaBoard() {
  const ideas = useQuery(api.ideas.list) ?? [];
  const updateStatus = useMutation(api.ideas.updateStatus);

  const [stream, setStream] = useState("all");
  const [sourceType, setSourceType] = useState("all");
  const [sortBy, setSortBy] = useState("score");
  const [selectedId, setSelectedId] = useState<Id<"ideas"> | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [activeId, setActiveId] = useState<Id<"ideas"> | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const filtered = useMemo(() => {
    let result = [...ideas];

    if (stream !== "all") {
      result = result.filter((i) => i.stream === stream);
    }
    if (sourceType !== "all") {
      result = result.filter((i) => i.sourceType === sourceType);
    }

    result.sort((a, b) => {
      if (sortBy === "score") return b.score - a.score;
      if (sortBy === "date") return b._creationTime - a._creationTime;
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return 0;
    });

    return result;
  }, [ideas, stream, sourceType, sortBy]);

  const columnIdeas = useMemo(() => {
    const map: Record<string, Doc<"ideas">[]> = {};
    for (const col of COLUMNS) {
      map[col.id] = filtered.filter((i) => i.status === col.id);
    }
    return map;
  }, [filtered]);

  const activeIdea = activeId
    ? ideas.find((i) => i._id === activeId)
    : undefined;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as Id<"ideas">);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const overId = over.id as string;
    const isColumn = COLUMNS.some((c) => c.id === overId);
    if (!isColumn) return;

    const idea = ideas.find((i) => i._id === active.id);
    if (!idea || idea.status === overId) return;

    await updateStatus({
      id: idea._id,
      status: overId as ColumnStatus,
    });
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <IdeaFilters
          stream={stream}
          onStreamChange={setStream}
          sourceType={sourceType}
          onSourceTypeChange={setSourceType}
          sortBy={sortBy}
          onSortByChange={setSortBy}
        />
        <Button onClick={() => setShowCreate(true)}>+ Add Idea</Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <DroppableColumn
              key={col.id}
              status={col.id}
              label={col.label}
              color={col.color}
              ideas={columnIdeas[col.id] || []}
              onCardClick={setSelectedId}
            />
          ))}
        </div>

        <DragOverlay>
          {activeIdea ? (
            <div className="w-[280px]">
              <IdeaCard idea={activeIdea} onClick={() => {}} isDragging />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <IdeaModal
        ideaId={selectedId}
        open={selectedId !== null}
        onClose={() => setSelectedId(null)}
      />

      <CreateIdeaModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
      />
    </div>
  );
}
