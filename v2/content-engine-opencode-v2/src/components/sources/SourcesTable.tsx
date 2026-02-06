import { useMutation, useQuery } from "convex/react";
import { useMemo, useState } from "react";

import { api } from "../../lib/api";
import { SOURCE_PRIORITIES, SOURCE_TYPES } from "../../lib/constants";
import type { Source, SourceId, SourcePriority, SourceType } from "../../lib/types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { SourceForm, type SourceFormValues } from "./SourceForm";

type ActiveFilter = "all" | "active" | "inactive";

function omitUndefined<T extends object>(value: T) {
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).filter(([, entryValue]) => entryValue !== undefined),
  ) as Partial<T>;
}

export function SourcesTable() {
  const [typeFilter, setTypeFilter] = useState<"all" | SourceType>("all");
  const [priorityFilter, setPriorityFilter] = useState<"all" | SourcePriority>("all");
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [selectedSourceId, setSelectedSourceId] = useState<SourceId | null>(null);
  const [error, setError] = useState<string | null>(null);

  const listArgs = useMemo(() => {
    const args: {
      type?: SourceType;
      priority?: SourcePriority;
      active?: boolean;
    } = {};

    if (typeFilter !== "all") {
      args.type = typeFilter;
    }

    if (priorityFilter !== "all") {
      args.priority = priorityFilter;
    }

    if (activeFilter !== "all") {
      args.active = activeFilter === "active";
    }

    return args;
  }, [activeFilter, priorityFilter, typeFilter]);

  const sources = useQuery(api.sources.listSources, listArgs) as Source[] | undefined;
  const createSource = useMutation(api.sources.createSource);
  const updateSource = useMutation(api.sources.updateSource);
  const toggleSourceActive = useMutation(api.sources.toggleSourceActive);
  const deleteSource = useMutation(api.sources.deleteSource);

  const selectedSource = useMemo(
    () => sources?.find((item) => item._id === selectedSourceId),
    [selectedSourceId, sources],
  );

  const saveCreate = async (values: SourceFormValues) => {
    setError(null);
    try {
      await createSource(omitUndefined(values));
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Failed to create source.");
      throw issue;
    }
  };

  const saveUpdate = async (sourceId: SourceId, values: SourceFormValues) => {
    setError(null);
    try {
      await updateSource({ sourceId, patch: omitUndefined(values) });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Failed to update source.");
      throw issue;
    }
  };

  const onToggleActive = async (sourceId: SourceId, active: boolean) => {
    setError(null);
    try {
      await toggleSourceActive({ sourceId, active });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Failed to update source status.");
    }
  };

  const onDelete = async (sourceId: SourceId) => {
    if (!window.confirm("Delete this source? This cannot be undone.")) {
      return;
    }

    setError(null);
    try {
      await deleteSource({ sourceId });
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Failed to delete source.");
    }
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[160px] flex-col gap-1 text-sm text-slate-300">
          Type
          <select
            className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as "all" | SourceType)}
          >
            <option value="all">All types</option>
            {SOURCE_TYPES.map((sourceType) => (
              <option key={sourceType} value={sourceType}>
                {sourceType}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-[160px] flex-col gap-1 text-sm text-slate-300">
          Priority
          <select
            className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
            value={priorityFilter}
            onChange={(event) => setPriorityFilter(event.target.value as "all" | SourcePriority)}
          >
            <option value="all">All priorities</option>
            {SOURCE_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-[160px] flex-col gap-1 text-sm text-slate-300">
          Active
          <select
            className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value as ActiveFilter)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </label>

        <div className="ml-auto">
          <Button
            onClick={() => {
              setModalMode("create");
              setSelectedSourceId(null);
              setModalOpen(true);
            }}
          >
            Add Source
          </Button>
        </div>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      <Card className="overflow-x-auto p-0">
        {sources === undefined ? (
          <p className="p-4 text-sm text-slate-300">Loading sources...</p>
        ) : sources.length === 0 ? (
          <p className="p-4 text-sm text-slate-300">No sources found for these filters.</p>
        ) : (
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-700/90 text-left text-slate-300">
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">Handle</th>
                <th className="px-4 py-3 font-medium">Priority</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr className="border-b border-slate-700/60 text-slate-200" key={source._id}>
                  <td className="px-4 py-3">{source.name}</td>
                  <td className="px-4 py-3">{source.type}</td>
                  <td className="px-4 py-3">{source.handle}</td>
                  <td className="px-4 py-3">{source.priority}</td>
                  <td className="px-4 py-3">{source.category ?? "-"}</td>
                  <td className="px-4 py-3">
                    <label className="inline-flex items-center gap-2">
                      <input
                        aria-label={`Toggle ${source.name} active state`}
                        checked={source.active}
                        className="h-4 w-4 accent-sky-500"
                        type="checkbox"
                        onChange={(event) => void onToggleActive(source._id, event.target.checked)}
                      />
                      {source.active ? "Active" : "Inactive"}
                    </label>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setModalMode("edit");
                          setSelectedSourceId(source._id);
                          setModalOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => void onDelete(source._id)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <SourceForm
        mode={modalMode}
        open={modalOpen}
        source={selectedSource}
        onClose={() => setModalOpen(false)}
        onCreate={saveCreate}
        onUpdate={saveUpdate}
      />
    </section>
  );
}
