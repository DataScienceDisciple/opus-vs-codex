import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";

import { api } from "../../lib/api";
import { BOARD_STATUSES } from "../../lib/constants";
import { cn } from "../../lib/cn";
import type { BoardIdeaStatus, Idea, IdeaId, IdeaStatus, IdeaStream } from "../../lib/types";
import { Card } from "../ui/Card";
import { IdeaColumn } from "./IdeaColumn";
import { IdeaFilters, type IdeaSort } from "./IdeaFilters";
import { IdeaModal, type IdeaFormValues } from "./IdeaModal";

type IdeaMode = "create" | "edit";

function isBoardIdeaStatus(value: string): value is BoardIdeaStatus {
  return BOARD_STATUSES.includes(value as BoardIdeaStatus);
}

function toIdeaMutationValues(values: IdeaFormValues) {
  return {
    title: values.title,
    summary: values.summary,
    sourceType: values.sourceType,
    status: values.status,
    stream: values.stream,
    score: values.score,
    tags: values.tags,
    ...(values.sourceUrl ? { sourceUrl: values.sourceUrl } : {}),
    ...(values.notes ? { notes: values.notes } : {}),
  };
}

export function IdeaBoard() {
  const [streamFilter, setStreamFilter] = useState<"all" | IdeaStream>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | BoardIdeaStatus>("all");
  const [sort, setSort] = useState<IdeaSort>("score_desc");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<IdeaMode>("create");
  const [selectedIdeaId, setSelectedIdeaId] = useState<IdeaId | null>(null);
  const [activeDragId, setActiveDragId] = useState<IdeaId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const listArgs = useMemo(() => {
    const args: {
      stream?: IdeaStream;
      status?: IdeaStatus;
      sort?: IdeaSort;
    } = {
      sort,
    };

    if (streamFilter !== "all") {
      args.stream = streamFilter;
    }

    if (statusFilter !== "all") {
      args.status = statusFilter;
    }

    return args;
  }, [sort, statusFilter, streamFilter]);

  const ideas = useQuery(api.ideas.listIdeas, listArgs) as Idea[] | undefined;
  const createIdea = useMutation(api.ideas.createIdea);
  const updateIdea = useMutation(api.ideas.updateIdea);
  const moveIdeaStatus = useMutation(api.ideas.moveIdeaStatus);
  const deleteIdea = useMutation(api.ideas.deleteIdea);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const visibleStatuses = statusFilter === "all" ? BOARD_STATUSES : [statusFilter];

  const ideasByStatus = useMemo(() => {
    const grouped: Record<BoardIdeaStatus, Idea[]> = {
      inbox: [],
      considering: [],
      writing: [],
      published: [],
    };

    for (const idea of ideas ?? []) {
      if (isBoardIdeaStatus(idea.status)) {
        grouped[idea.status].push(idea);
      }
    }

    return grouped;
  }, [ideas]);

  const selectedIdea = useMemo(
    () => ideas?.find((idea) => idea._id === selectedIdeaId),
    [ideas, selectedIdeaId],
  );

  const activeDragIdea = useMemo(
    () => ideas?.find((idea) => idea._id === activeDragId),
    [activeDragId, ideas],
  );

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    for (const idea of ideas ?? []) {
      for (const tag of idea.tags) {
        tags.add(tag);
      }
    }
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  }, [ideas]);

  const saveCreate = async (values: IdeaFormValues) => {
    setError(null);
    try {
      await createIdea(toIdeaMutationValues(values));
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Failed to create idea.");
      throw issue;
    }
  };

  const saveUpdate = async (ideaId: IdeaId, values: IdeaFormValues) => {
    setError(null);
    try {
      await updateIdea({ ideaId, patch: toIdeaMutationValues(values) });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Failed to update idea.");
      throw issue;
    }
  };

  const saveDelete = async (ideaId: IdeaId) => {
    setError(null);
    try {
      await deleteIdea({ ideaId });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Failed to delete idea.");
      throw issue;
    }
  };

  const saveMove = async (ideaId: IdeaId, status: IdeaStatus) => {
    setError(null);
    try {
      await moveIdeaStatus({ ideaId, status });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Failed to move idea.");
      throw issue;
    }
  };

  const onDragStart = (event: DragStartEvent) => {
    setActiveDragId(String(event.active.id) as IdeaId);
  };

  const onDragEnd = (event: DragEndEvent) => {
    setActiveDragId(null);

    const overId = event.over?.id;
    if (typeof overId !== "string" || !isBoardIdeaStatus(overId)) {
      return;
    }

    const ideaId = String(event.active.id) as IdeaId;
    const targetStatus = overId as IdeaStatus;
    const currentIdea = ideas?.find((item) => item._id === ideaId);

    if (!currentIdea || currentIdea.status === targetStatus) {
      return;
    }

    void saveMove(ideaId, targetStatus);
  };

  return (
    <section>
      <IdeaFilters
        sort={sort}
        statusFilter={statusFilter}
        streamFilter={streamFilter}
        onAddIdea={() => {
          setModalMode("create");
          setSelectedIdeaId(null);
          setModalOpen(true);
        }}
        onSortChange={setSort}
        onStatusChange={setStatusFilter}
        onStreamChange={setStreamFilter}
      />

      {error ? <p className="mb-2 text-sm text-red-300">{error}</p> : null}

      {ideas === undefined ? (
        <Card>
          <p className="text-sm text-slate-300">Loading ideas...</p>
        </Card>
      ) : (
        <DndContext sensors={sensors} onDragEnd={onDragEnd} onDragStart={onDragStart}>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {visibleStatuses.map((status) => (
              <IdeaColumn
                key={status}
                ideas={ideasByStatus[status]}
                status={status}
                onOpenIdea={(idea) => {
                  setModalMode("edit");
                  setSelectedIdeaId(idea._id);
                  setModalOpen(true);
                }}
              />
            ))}
          </div>

          <DragOverlay>
            {activeDragIdea ? (
              <Card className={cn("w-[280px] border-sky-400/70 bg-slate-800 p-3")}>{activeDragIdea.title}</Card>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <IdeaModal
        existingTags={allTags}
        idea={selectedIdea}
        mode={modalMode}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={saveCreate}
        onDelete={saveDelete}
        onMoveNext={saveMove}
        onUpdate={saveUpdate}
      />
    </section>
  );
}
