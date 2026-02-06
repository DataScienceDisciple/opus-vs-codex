import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc, Id } from "../../../convex/_generated/dataModel";
import SourceIcon from "../ui/SourceIcon";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import SourceForm from "./SourceForm";

const priorityColor = {
  high: "red",
  medium: "yellow",
  low: "slate",
} as const;

export default function SourcesTable() {
  const sources = useQuery(api.sources.list) ?? [];
  const toggleActive = useMutation(api.sources.toggleActive);
  const removeSource = useMutation(api.sources.remove);
  const updateSource = useMutation(api.sources.update);

  const [showForm, setShowForm] = useState(false);
  const [filterType, setFilterType] = useState("all");
  const [filterPriority, setFilterPriority] = useState("all");
  const [filterActive, setFilterActive] = useState("all");
  const [editingId, setEditingId] = useState<Id<"sources"> | null>(null);
  const [editForm, setEditForm] = useState<Partial<Doc<"sources">>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<Id<"sources"> | null>(
    null
  );
  const [sortBy, setSortBy] = useState<"name" | "type" | "priority">("name");

  let filtered = [...sources];
  if (filterType !== "all") filtered = filtered.filter((s) => s.type === filterType);
  if (filterPriority !== "all") filtered = filtered.filter((s) => s.priority === filterPriority);
  if (filterActive !== "all") filtered = filtered.filter((s) => (filterActive === "active" ? s.active : !s.active));

  filtered.sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "type") return a.type.localeCompare(b.type);
    const order = { high: 0, medium: 1, low: 2 };
    return order[a.priority] - order[b.priority];
  });

  function startEdit(source: Doc<"sources">) {
    setEditingId(source._id);
    setEditForm({
      name: source.name,
      type: source.type,
      handle: source.handle,
      url: source.url,
      priority: source.priority,
      category: source.category,
    });
  }

  async function saveEdit() {
    if (!editingId) return;
    await updateSource({
      id: editingId,
      name: editForm.name,
      type: editForm.type,
      handle: editForm.handle,
      url: editForm.url,
      priority: editForm.priority,
      category: editForm.category,
    });
    setEditingId(null);
  }

  const selectClass =
    "bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50";
  const cellInputClass =
    "bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-slate-200 w-full focus:outline-none focus:ring-1 focus:ring-sky-500/50";

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className={selectClass}
            aria-label="Filter by type"
          >
            <option value="all">All Types</option>
            <option value="x">X</option>
            <option value="youtube">YouTube</option>
            <option value="hn">Hacker News</option>
            <option value="podcast">Podcast</option>
          </select>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className={selectClass}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={filterActive}
            onChange={(e) => setFilterActive(e.target.value)}
            className={selectClass}
            aria-label="Filter by active status"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "name" | "type" | "priority")
            }
            className={selectClass}
            aria-label="Sort by"
          >
            <option value="name">Sort by Name</option>
            <option value="type">Sort by Type</option>
            <option value="priority">Sort by Priority</option>
          </select>
        </div>
        <Button onClick={() => setShowForm(true)}>+ Add Source</Button>
      </div>

      {showForm && <SourceForm onClose={() => setShowForm(false)} />}

      {sources.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-slate-500 text-lg mb-2">No sources yet</p>
          <p className="text-slate-600 text-sm">
            Add your first content source to get started
          </p>
        </div>
      ) : (
        <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider border-b border-slate-700/50">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Handle</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {filtered.map((source) => (
                <tr
                  key={source._id}
                  className="hover:bg-slate-700/20 transition-colors"
                >
                  <td className="px-4 py-3 text-sm text-slate-200">
                    {editingId === source._id ? (
                      <input
                        className={cellInputClass}
                        value={editForm.name ?? ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                      />
                    ) : (
                      source.name
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {editingId === source._id ? (
                      <select
                        className={cellInputClass}
                        value={editForm.type ?? ""}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            type: e.target.value as Doc<"sources">["type"],
                          })
                        }
                      >
                        <option value="x">X</option>
                        <option value="youtube">YouTube</option>
                        <option value="hn">HN</option>
                        <option value="podcast">Podcast</option>
                      </select>
                    ) : (
                      <span className="flex items-center gap-1.5 text-slate-400">
                        <SourceIcon type={source.type} className="w-4 h-4" />
                        <span className="text-xs">{source.type}</span>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-400">
                    {editingId === source._id ? (
                      <input
                        className={cellInputClass}
                        value={editForm.handle ?? ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, handle: e.target.value })
                        }
                      />
                    ) : (
                      source.handle
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {editingId === source._id ? (
                      <select
                        className={cellInputClass}
                        value={editForm.priority ?? ""}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            priority: e.target
                              .value as Doc<"sources">["priority"],
                          })
                        }
                      >
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    ) : (
                      <Badge color={priorityColor[source.priority]}>
                        {source.priority}
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-400">
                    {editingId === source._id ? (
                      <select
                        className={cellInputClass}
                        value={editForm.category ?? ""}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            category: e.target.value
                              ? (e.target.value as "quick_scan" | "deep_dive")
                              : undefined,
                          })
                        }
                      >
                        <option value="">None</option>
                        <option value="quick_scan">Quick Scan</option>
                        <option value="deep_dive">Deep Dive</option>
                      </select>
                    ) : (
                      source.category?.replace("_", " ") ?? "-"
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive({ id: source._id })}
                      className={`w-10 h-5 rounded-full transition-colors duration-200 relative ${
                        source.active ? "bg-green-500" : "bg-slate-600"
                      }`}
                      aria-label={`Toggle ${source.name} active status`}
                    >
                      <span
                        className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
                          source.active ? "translate-x-5" : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {editingId === source._id ? (
                        <>
                          <Button size="sm" onClick={saveEdit}>
                            Save
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => startEdit(source)}
                          >
                            Edit
                          </Button>
                          {deleteConfirm === source._id ? (
                            <div className="flex items-center gap-1">
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={async () => {
                                  await removeSource({ id: source._id });
                                  setDeleteConfirm(null);
                                }}
                              >
                                Confirm
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteConfirm(null)}
                              >
                                No
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setDeleteConfirm(source._id)}
                            >
                              Delete
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
