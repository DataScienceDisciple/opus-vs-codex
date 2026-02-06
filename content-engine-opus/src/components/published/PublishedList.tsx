import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Modal from "../ui/Modal";

const platformColor = {
  medium: "green",
  youtube: "red",
  both: "sky",
} as const;

export default function PublishedList() {
  const published = useQuery(api.published.list) ?? [];
  const createPublished = useMutation(api.published.create);
  const removePublished = useMutation(api.published.remove);
  const ideas = useQuery(api.ideas.list) ?? [];

  const [search, setSearch] = useState("");
  const [filterPlatform, setFilterPlatform] = useState("all");
  const [showCreate, setShowCreate] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<Id<"published"> | null>(
    null
  );

  const [form, setForm] = useState({
    title: "",
    platform: "medium" as string,
    url: "",
    ideaId: "" as string,
  });

  const filtered = useMemo(() => {
    let result = [...published];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((p) => p.title.toLowerCase().includes(q));
    }
    if (filterPlatform !== "all") {
      result = result.filter((p) => p.platform === filterPlatform);
    }
    return result;
  }, [published, search, filterPlatform]);

  const ideaMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const idea of ideas) {
      map.set(idea._id, idea.title);
    }
    return map;
  }, [ideas]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.url.trim()) return;
    await createPublished({
      title: form.title.trim(),
      platform: form.platform as "medium" | "youtube" | "both",
      url: form.url.trim(),
      publishedAt: Date.now(),
      ideaId: form.ideaId
        ? (form.ideaId as Id<"ideas">)
        : undefined,
    });
    setForm({ title: "", platform: "medium", url: "", ideaId: "" });
    setShowCreate(false);
  }

  const selectClass =
    "bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50";
  const inputClass =
    "w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50";

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={selectClass}
            placeholder="Search by title..."
            aria-label="Search published content"
          />
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className={selectClass}
            aria-label="Filter by platform"
          >
            <option value="all">All Platforms</option>
            <option value="medium">Medium</option>
            <option value="youtube">YouTube</option>
            <option value="both">Both</option>
          </select>
        </div>
        <Button onClick={() => setShowCreate(true)}>+ Add Published</Button>
      </div>

      {published.length === 0 && !showCreate ? (
        <div className="text-center py-16">
          <p className="text-slate-500 text-lg mb-2">No published content</p>
          <p className="text-slate-600 text-sm">
            Track your published articles and videos here
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((pub) => (
            <div
              key={pub._id}
              className="flex items-center justify-between bg-slate-800/50 rounded-xl border border-slate-700/50 px-4 py-3 hover:border-slate-600 transition-colors"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <a
                  href={pub.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-sky-400 hover:text-sky-300 truncate"
                >
                  {pub.title}
                </a>
                <Badge color={platformColor[pub.platform]}>
                  {pub.platform}
                </Badge>
                <span className="text-xs text-slate-500">
                  {new Date(pub.publishedAt).toLocaleDateString()}
                </span>
                {pub.ideaId && ideaMap.has(pub.ideaId) && (
                  <span className="text-xs text-slate-600 truncate">
                    from: {ideaMap.get(pub.ideaId)}
                  </span>
                )}
              </div>
              <div>
                {deleteConfirm === pub._id ? (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={async () => {
                        await removePublished({ id: pub._id });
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
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteConfirm(pub._id)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Add Published Content"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={inputClass}
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              URL *
            </label>
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              className={inputClass}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Platform
              </label>
              <select
                value={form.platform}
                onChange={(e) =>
                  setForm({ ...form, platform: e.target.value })
                }
                className={inputClass}
              >
                <option value="medium">Medium</option>
                <option value="youtube">YouTube</option>
                <option value="both">Both</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">
                Linked Idea
              </label>
              <select
                value={form.ideaId}
                onChange={(e) => setForm({ ...form, ideaId: e.target.value })}
                className={inputClass}
              >
                <option value="">None</option>
                {ideas.map((idea) => (
                  <option key={idea._id} value={idea._id}>
                    {idea.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
            <Button
              variant="secondary"
              type="button"
              onClick={() => setShowCreate(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Add</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
