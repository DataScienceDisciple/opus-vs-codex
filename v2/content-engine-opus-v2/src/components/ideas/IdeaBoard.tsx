import { useState, useMemo, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc, Id } from "../../../convex/_generated/dataModel";
import IdeaColumn from "./IdeaColumn";
import IdeaCard from "./IdeaCard";
import IdeaFilters from "./IdeaFilters";
import IdeaModal from "./IdeaModal";
import CreateIdeaModal from "./CreateIdeaModal";
import Button from "../ui/Button";

const columns = ["inbox", "considering", "writing", "published"] as const;
type Status = (typeof columns)[number];

export default function IdeaBoard() {
  const ideas = useQuery(api.ideas.list);
  const updateStatus = useMutation(api.ideas.updateStatus);

  const [streamFilter, setStreamFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [activeId, setActiveId] = useState<Id<"ideas"> | null>(null);
  const [selectedId, setSelectedId] = useState<Id<"ideas"> | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const filtered = useMemo(() => {
    if (!ideas) return [];
    return ideas.filter((idea) => {
      if (streamFilter !== "all" && idea.stream !== streamFilter) return false;
      if (sourceFilter !== "all" && idea.sourceType !== sourceFilter) return false;
      return true;
    });
  }, [ideas, streamFilter, sourceFilter]);

  const grouped = useMemo(() => {
    const groups: Record<Status, Doc<"ideas">[]> = {
      inbox: [],
      considering: [],
      writing: [],
      published: [],
    };
    for (const idea of filtered) {
      const status = idea.status as Status;
      if (groups[status]) {
        groups[status].push(idea);
      }
    }
    // Sort by score desc within each column
    for (const status of columns) {
      groups[status].sort((a, b) => b.score - a.score);
    }
    return groups;
  }, [filtered]);

  const activeIdea = useMemo(
    () => ideas?.find((i) => i._id === activeId) ?? null,
    [ideas, activeId],
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as Id<"ideas">);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveId(null);
      const { active, over } = event;
      if (!over) return;

      const ideaId = active.id as Id<"ideas">;

      // Determine target column: either the column ID directly, or the container of the item dropped on
      let targetStatus: string | undefined;
      if (columns.includes(over.id as Status)) {
        targetStatus = over.id as string;
      } else {
        // Dropped on another card — find which column it's in
        const sortableData = over.data.current?.sortable as
          | { containerId: string }
          | undefined;
        targetStatus = sortableData?.containerId;
      }

      if (!targetStatus || !columns.includes(targetStatus as Status)) return;

      // Check if status actually changed
      const idea = ideas?.find((i) => i._id === ideaId);
      if (!idea || idea.status === targetStatus) return;

      updateStatus({
        id: ideaId,
        status: targetStatus as Status,
      });
    },
    [ideas, updateStatus],
  );

  if (!ideas) {
    return (
      <div className="flex items-center justify-center h-64 text-text-muted">
        Loading ideas...
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-4">
        <IdeaFilters
          stream={streamFilter}
          onStreamChange={setStreamFilter}
          sourceType={sourceFilter}
          onSourceTypeChange={setSourceFilter}
        />
        <Button onClick={() => setShowCreate(true)}>+ Add Idea</Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((status) => (
            <IdeaColumn
              key={status}
              status={status}
              ideas={grouped[status]}
              onCardClick={(id) => setSelectedId(id as Id<"ideas">)}
            />
          ))}
        </div>

        <DragOverlay>
          {activeIdea ? <IdeaCard idea={activeIdea} overlay /> : null}
        </DragOverlay>
      </DndContext>

      {selectedId && (
        <IdeaModal
          ideaId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}

      {showCreate && (
        <CreateIdeaModal onClose={() => setShowCreate(false)} />
      )}
    </div>
  );
}
