import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import type { Id } from "../../../convex/_generated/dataModel";
import { api } from "@/convexApi";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SourceForm } from "@/components/sources/SourceForm";
import {
  SOURCE_CATEGORIES,
  SOURCE_CATEGORY_LABELS,
  SOURCE_PRIORITIES,
  SOURCE_PRIORITY_LABELS,
  SOURCE_TYPES,
  SOURCE_TYPE_LABELS,
  type SourceCategory,
  type SourcePriority,
  type SourceType,
} from "@/lib/constants";
import type { Source } from "@/types";

type SourceSort = "name" | "type" | "priority";

type SourceFilterType = "all" | SourceType;
type SourceFilterPriority = "all" | SourcePriority;
type SourceFilterActive = "all" | "active" | "inactive";

type SourceDraft = {
  name: string;
  type: SourceType;
  handle: string;
  url: string;
  priority: SourcePriority;
  category: SourceCategory | "";
};

function toDraft(source: Source): SourceDraft {
  return {
    name: source.name,
    type: source.type,
    handle: source.handle,
    url: source.url ?? "",
    priority: source.priority,
    category: source.category ?? "",
  };
}

export function SourcesTable() {
  const [typeFilter, setTypeFilter] = useState<SourceFilterType>("all");
  const [priorityFilter, setPriorityFilter] = useState<SourceFilterPriority>("all");
  const [activeFilter, setActiveFilter] = useState<SourceFilterActive>("all");
  const [sort, setSort] = useState<SourceSort>("name");
  const [editingId, setEditingId] = useState<Id<"sources"> | null>(null);
  const [draft, setDraft] = useState<SourceDraft | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sources = useQuery(api.sources.list, {
    type: typeFilter === "all" ? undefined : typeFilter,
    priority: priorityFilter === "all" ? undefined : priorityFilter,
    active:
      activeFilter === "all" ? undefined : activeFilter === "active" ? true : false,
    sort,
  });

  const createSource = useMutation(api.sources.create);
  const updateSource = useMutation(api.sources.update);
  const removeSource = useMutation(api.sources.remove);
  const toggleActive = useMutation(api.sources.toggleActive);
  const seedSources = useMutation(api.sources.seedDemo);

  const handleCreate = async (value: {
    name: string;
    type: SourceType;
    handle: string;
    url: string;
    priority: SourcePriority;
    category: SourceCategory | "";
    active: boolean;
  }) => {
    setIsSubmitting(true);
    try {
      await createSource({
        name: value.name,
        type: value.type,
        handle: value.handle,
        url: value.url || undefined,
        priority: value.priority,
        category: value.category || undefined,
        active: value.active,
      });
    } catch (error) {
      window.alert((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const beginEdit = (source: Source) => {
    setEditingId(source._id);
    setDraft(toDraft(source));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft(null);
  };

  const saveEdit = async () => {
    if (!editingId || !draft) {
      return;
    }

    setIsSubmitting(true);
    try {
      await updateSource({
        id: editingId,
        name: draft.name,
        type: draft.type,
        handle: draft.handle,
        url: draft.url,
        priority: draft.priority,
        category: draft.category || undefined,
      });
      cancelEdit();
    } catch (error) {
      window.alert((error as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: Id<"sources">) => {
    const confirmed = window.confirm("Delete this source?");
    if (!confirmed) {
      return;
    }

    try {
      await removeSource({ id });
      if (editingId === id) {
        cancelEdit();
      }
    } catch (error) {
      window.alert((error as Error).message);
    }
  };

  const updateDraft = <K extends keyof SourceDraft>(key: K, value: SourceDraft[K]) => {
    setDraft((current) =>
      current
        ? {
            ...current,
            [key]: value,
          }
        : current,
    );
  };

  return (
    <section>
      <SourceForm isSubmitting={isSubmitting} onSubmit={handleCreate} />

      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-md border border-slate-700 bg-dashboard-card p-4">
        <label className="flex min-w-[160px] flex-col gap-1 text-sm text-dashboard-muted">
          Type
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as SourceFilterType)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Filter sources by type"
          >
            <option value="all">All types</option>
            {SOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {SOURCE_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-[160px] flex-col gap-1 text-sm text-dashboard-muted">
          Priority
          <select
            value={priorityFilter}
            onChange={(event) =>
              setPriorityFilter(event.target.value as SourceFilterPriority)
            }
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Filter sources by priority"
          >
            <option value="all">All priorities</option>
            {SOURCE_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {SOURCE_PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-[160px] flex-col gap-1 text-sm text-dashboard-muted">
          Active
          <select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value as SourceFilterActive)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Filter sources by active status"
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>

        <label className="flex min-w-[160px] flex-col gap-1 text-sm text-dashboard-muted">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as SourceSort)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Sort sources"
          >
            <option value="name">Name</option>
            <option value="type">Type</option>
            <option value="priority">Priority</option>
          </select>
        </label>
      </div>

      {!sources ? (
        <div className="rounded-md border border-slate-700 bg-dashboard-card p-6 text-dashboard-muted">
          Loading sources…
        </div>
      ) : sources.length === 0 ? (
        <div className="rounded-md border border-slate-700 bg-dashboard-card p-6">
          <h2 className="text-lg font-semibold text-dashboard-text">No sources found</h2>
          <p className="mt-1 text-sm text-dashboard-muted">
            Add a source above or seed sample data.
          </p>
          <div className="mt-4">
            <Button
              variant="secondary"
              onClick={() => {
                void seedSources({});
              }}
            >
              Seed Demo Sources
            </Button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-slate-700 bg-dashboard-card">
          <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-900/70">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Name
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Type
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Handle
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Priority
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Category
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Active
                </th>
                <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {sources.map((source) => {
                const isEditing = editingId === source._id;

                return (
                  <tr key={source._id}>
                    <td className="px-3 py-2 text-sm text-dashboard-text">
                      {isEditing ? (
                        <input
                          value={draft?.name ?? ""}
                          onChange={(event) => updateDraft("name", event.target.value)}
                          className="w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-dashboard-text"
                          aria-label="Edit source name"
                        />
                      ) : (
                        source.name
                      )}
                    </td>
                    <td className="px-3 py-2 text-sm text-dashboard-text">
                      {isEditing ? (
                        <select
                          value={draft?.type ?? source.type}
                          onChange={(event) =>
                            updateDraft("type", event.target.value as SourceType)
                          }
                          className="w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-dashboard-text"
                          aria-label="Edit source type"
                        >
                          {SOURCE_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {SOURCE_TYPE_LABELS[type]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        SOURCE_TYPE_LABELS[source.type]
                      )}
                    </td>
                    <td className="px-3 py-2 text-sm text-dashboard-text">
                      {isEditing ? (
                        <input
                          value={draft?.handle ?? ""}
                          onChange={(event) => updateDraft("handle", event.target.value)}
                          className="w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-dashboard-text"
                          aria-label="Edit source handle"
                        />
                      ) : source.url ? (
                        <a href={source.url} target="_blank" rel="noreferrer">
                          {source.handle}
                        </a>
                      ) : (
                        source.handle
                      )}
                    </td>
                    <td className="px-3 py-2 text-sm text-dashboard-text">
                      {isEditing ? (
                        <select
                          value={draft?.priority ?? source.priority}
                          onChange={(event) =>
                            updateDraft("priority", event.target.value as SourcePriority)
                          }
                          className="w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-dashboard-text"
                          aria-label="Edit source priority"
                        >
                          {SOURCE_PRIORITIES.map((priority) => (
                            <option key={priority} value={priority}>
                              {SOURCE_PRIORITY_LABELS[priority]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Badge
                          variant={
                            source.priority === "high"
                              ? "danger"
                              : source.priority === "medium"
                                ? "warning"
                                : "default"
                          }
                        >
                          {SOURCE_PRIORITY_LABELS[source.priority]}
                        </Badge>
                      )}
                    </td>
                    <td className="px-3 py-2 text-sm text-dashboard-text">
                      {isEditing ? (
                        <select
                          value={draft?.category ?? ""}
                          onChange={(event) =>
                            updateDraft("category", event.target.value as SourceCategory | "")
                          }
                          className="w-full rounded-md border border-slate-600 bg-slate-800 px-2 py-1 text-dashboard-text"
                          aria-label="Edit source category"
                        >
                          <option value="">None</option>
                          {SOURCE_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {SOURCE_CATEGORY_LABELS[category]}
                            </option>
                          ))}
                        </select>
                      ) : source.category ? (
                        SOURCE_CATEGORY_LABELS[source.category]
                      ) : (
                        <span className="text-dashboard-muted">—</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-sm text-dashboard-text">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={source.active}
                          onChange={(event) => {
                            void toggleActive({
                              id: source._id,
                              active: event.target.checked,
                            });
                          }}
                          aria-label={`Toggle active status for ${source.name}`}
                        />
                        {source.active ? "Yes" : "No"}
                      </label>
                    </td>
                    <td className="px-3 py-2 text-right text-sm">
                      <div className="flex justify-end gap-2">
                        {isEditing ? (
                          <>
                            <Button
                              variant="secondary"
                              className="px-2 py-1 text-xs"
                              onClick={() => void saveEdit()}
                              disabled={isSubmitting}
                            >
                              Save
                            </Button>
                            <Button
                              variant="ghost"
                              className="px-2 py-1 text-xs"
                              onClick={cancelEdit}
                              disabled={isSubmitting}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <Button
                            variant="secondary"
                            className="px-2 py-1 text-xs"
                            onClick={() => beginEdit(source)}
                          >
                            Edit
                          </Button>
                        )}
                        <Button
                          variant="danger"
                          className="px-2 py-1 text-xs"
                          onClick={() => void handleDelete(source._id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
