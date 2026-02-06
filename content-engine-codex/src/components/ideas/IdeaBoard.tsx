import { useMemo, useState, type DragEvent } from "react";
import { useMutation, useQuery } from "convex/react";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "@/convexApi";
import type { Idea } from "@/types";
import {
  IDEA_BOARD_STATUSES,
  IDEA_STATUS_LABELS,
  type IdeaBoardStatus,
  type IdeaStatus,
  type IdeaStream,
} from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { IdeaCard } from "@/components/ideas/IdeaCard";
import { IdeaFilters } from "@/components/ideas/IdeaFilters";
import { IdeaModal, type IdeaFormValue } from "@/components/ideas/IdeaModal";

type IdeaSort = "score" | "date" | "title";

type ModalState =
  | {
      mode: "create";
      idea: null;
    }
  | {
      mode: "edit";
      idea: Idea;
    };

export function IdeaBoard() {
  const [statusFilter, setStatusFilter] = useState<"all" | IdeaStatus>("all");
  const [streamFilter, setStreamFilter] = useState<"all" | IdeaStream>("all");
  const [sort, setSort] = useState<IdeaSort>("score");
  const [modal, setModal] = useState<ModalState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const ideas = useQuery(api.ideas.list, {
    status: statusFilter === "all" ? undefined : statusFilter,
    stream: streamFilter === "all" ? undefined : streamFilter,
    sort,
  });

  const tagSuggestions = useQuery(api.ideas.tagSuggestions, {});

  const createIdea = useMutation(api.ideas.create);
  const updateIdea = useMutation(api.ideas.update);
  const removeIdea = useMutation(api.ideas.remove);
  const moveStatus = useMutation(api.ideas.moveStatus);
  const moveToNextStatus = useMutation(api.ideas.moveToNextStatus);
  const seedIdeas = useMutation(api.ideas.seedDemo);

  const groupedIdeas = useMemo(() => {
    const initial: Record<IdeaBoardStatus, Idea[]> = {
      inbox: [],
      considering: [],
      writing: [],
      published: [],
    };

    for (const idea of ideas ?? []) {
      if (idea.status in initial) {
        initial[idea.status as IdeaBoardStatus].push(idea);
      }
    }

    return initial;
  }, [ideas]);

  const closeModal = () => setModal(null);

  const handleSave = async (value: IdeaFormValue) => {
    setIsSubmitting(true);
    try {
      if (modal?.mode === "create") {
        await createIdea({
          title: value.title,
          summary: value.summary,
          sourceType: value.sourceType,
          sourceUrl: value.sourceUrl || undefined,
          status: value.status,
          stream: value.stream,
          score: value.score,
          tags: value.tags,
          notes: value.notes || undefined,
        });
      }

      if (modal?.mode === "edit") {
        await updateIdea({
          id: modal.idea._id,
          title: value.title,
          summary: value.summary,
          sourceType: value.sourceType,
          sourceUrl: value.sourceUrl,
          status: value.status,
          stream: value.stream,
          score: value.score,
          tags: value.tags,
          notes: value.notes,
        });
      }

      closeModal();
    } catch (error) {
      window.alert((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (modal?.mode !== "edit") {
      return;
    }

    setIsSubmitting(true);
    try {
      await removeIdea({ id: modal.idea._id });
      closeModal();
    } catch (error) {
      window.alert((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMoveNext = async () => {
    if (modal?.mode !== "edit") {
      return;
    }

    setIsSubmitting(true);
    try {
      await moveToNextStatus({ id: modal.idea._id });
      closeModal();
    } catch (error) {
      window.alert((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDrop = async (event: DragEvent<HTMLElement>, status: IdeaBoardStatus) => {
    event.preventDefault();
    const rawId = event.dataTransfer.getData("application/x-idea-id");
    if (!rawId) {
      return;
    }

    try {
      await moveStatus({
        id: rawId as Id<"ideas">,
        status,
      });
    } catch (error) {
      window.alert((error as Error).message);
    }
  };

  const hasIdeas = Boolean(ideas && ideas.length > 0);

  return (
    <section>
      <IdeaFilters
        status={statusFilter}
        stream={streamFilter}
        sort={sort}
        onStatusChange={setStatusFilter}
        onStreamChange={setStreamFilter}
        onSortChange={setSort}
        onAddIdea={() => setModal({ mode: "create", idea: null })}
      />

      {!ideas ? (
        <div className="rounded-md border border-slate-700 bg-dashboard-card p-6 text-dashboard-muted">
          Loading ideas…
        </div>
      ) : !hasIdeas ? (
        <div className="rounded-md border border-slate-700 bg-dashboard-card p-6">
          <h2 className="text-lg font-semibold text-dashboard-text">No ideas yet</h2>
          <p className="mt-1 text-sm text-dashboard-muted">
            Create your first idea, or seed a few examples to explore the workflow.
          </p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => setModal({ mode: "create", idea: null })}>Create Idea</Button>
            <Button
              variant="secondary"
              onClick={() => {
                void seedIdeas({});
              }}
            >
              Seed Demo Ideas
            </Button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[980px] grid-cols-4 gap-4">
            {IDEA_BOARD_STATUSES.map((status) => (
              <section
                key={status}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => void handleDrop(event, status)}
                className="rounded-md border border-slate-700 bg-dashboard-card p-3"
                aria-label={`${IDEA_STATUS_LABELS[status]} column`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-dashboard-muted">
                    {IDEA_STATUS_LABELS[status]}
                  </h3>
                  <span className="text-xs text-dashboard-muted">
                    {groupedIdeas[status].length}
                  </span>
                </div>
                <div className="space-y-3">
                  {groupedIdeas[status].length > 0 ? (
                    groupedIdeas[status].map((idea) => (
                      <IdeaCard
                        key={idea._id}
                        idea={idea}
                        onOpen={(selected) => setModal({ mode: "edit", idea: selected })}
                      />
                    ))
                  ) : (
                    <p className="rounded-md border border-dashed border-slate-600 p-3 text-xs text-dashboard-muted">
                      Drop ideas here
                    </p>
                  )}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      <IdeaModal
        open={Boolean(modal)}
        mode={modal?.mode ?? "create"}
        idea={modal?.idea ?? null}
        existingTags={tagSuggestions ?? []}
        isSubmitting={isSubmitting}
        onClose={closeModal}
        onSubmit={handleSave}
        onDelete={modal?.mode === "edit" ? handleDelete : undefined}
        onMoveToNext={modal?.mode === "edit" ? handleMoveNext : undefined}
      />
    </section>
  );
}
