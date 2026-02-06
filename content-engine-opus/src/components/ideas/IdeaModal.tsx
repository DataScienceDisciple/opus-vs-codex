import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc, Id } from "../../../convex/_generated/dataModel";
import Modal from "../ui/Modal";
import Button from "../ui/Button";

interface IdeaModalProps {
  ideaId: Id<"ideas"> | null;
  open: boolean;
  onClose: () => void;
}

const STATUS_ORDER = [
  "inbox",
  "considering",
  "writing",
  "published",
] as const;

export default function IdeaModal({ ideaId, open, onClose }: IdeaModalProps) {
  const idea = useQuery(api.ideas.getById, ideaId ? { id: ideaId } : "skip");
  const updateIdea = useMutation(api.ideas.update);
  const removeIdea = useMutation(api.ideas.remove);
  const allTags = useQuery(api.ideas.allTags) ?? [];

  const [form, setForm] = useState({
    title: "",
    summary: "",
    sourceType: "manual" as string,
    sourceUrl: "",
    status: "inbox" as string,
    stream: "evergreen" as string,
    score: 5,
    tags: [] as string[],
    notes: "",
  });
  const [tagInput, setTagInput] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (idea) {
      setForm({
        title: idea.title,
        summary: idea.summary,
        sourceType: idea.sourceType,
        sourceUrl: idea.sourceUrl ?? "",
        status: idea.status,
        stream: idea.stream,
        score: idea.score,
        tags: [...idea.tags],
        notes: idea.notes ?? "",
      });
    }
  }, [idea]);

  if (!idea) return null;

  const nextStatus = (() => {
    const idx = STATUS_ORDER.indexOf(
      form.status as (typeof STATUS_ORDER)[number]
    );
    if (idx >= 0 && idx < STATUS_ORDER.length - 1) {
      return STATUS_ORDER[idx + 1];
    }
    return null;
  })();

  async function handleSave() {
    if (!ideaId) return;
    await updateIdea({
      id: ideaId,
      title: form.title,
      summary: form.summary,
      sourceType: form.sourceType as Doc<"ideas">["sourceType"],
      sourceUrl: form.sourceUrl || undefined,
      status: form.status as Doc<"ideas">["status"],
      stream: form.stream as Doc<"ideas">["stream"],
      score: form.score,
      tags: form.tags,
      notes: form.notes || undefined,
    });
    onClose();
  }

  async function handleDelete() {
    if (!ideaId) return;
    await removeIdea({ id: ideaId });
    onClose();
  }

  function addTag(tag: string) {
    const trimmed = tag.trim().toLowerCase();
    if (trimmed && !form.tags.includes(trimmed)) {
      setForm({ ...form, tags: [...form.tags, trimmed] });
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    setForm({ ...form, tags: form.tags.filter((t) => t !== tag) });
  }

  const tagSuggestions = allTags.filter(
    (t) =>
      t.includes(tagInput.toLowerCase()) &&
      !form.tags.includes(t) &&
      tagInput.length > 0
  );

  const inputClass =
    "w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50";

  return (
    <Modal open={open} onClose={onClose} title="Edit Idea">
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Title
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Summary
          </label>
          <textarea
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className={`${inputClass} h-20 resize-none`}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Source Type
            </label>
            <select
              value={form.sourceType}
              onChange={(e) =>
                setForm({ ...form, sourceType: e.target.value })
              }
              className={inputClass}
            >
              <option value="x">X</option>
              <option value="youtube">YouTube</option>
              <option value="hn">Hacker News</option>
              <option value="manual">Manual</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className={inputClass}
            >
              <option value="inbox">Inbox</option>
              <option value="considering">Considering</option>
              <option value="writing">Writing</option>
              <option value="published">Published</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Source URL
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              value={form.sourceUrl}
              onChange={(e) =>
                setForm({ ...form, sourceUrl: e.target.value })
              }
              className={`${inputClass} flex-1`}
              placeholder="https://..."
            />
            {form.sourceUrl && (
              <a
                href={form.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center px-3 bg-slate-700 rounded-lg text-sky-400 hover:text-sky-300 text-sm"
              >
                Open
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Stream
            </label>
            <div className="flex gap-3">
              {(["timely", "evergreen"] as const).map((s) => (
                <label
                  key={s}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="stream"
                    value={s}
                    checked={form.stream === s}
                    onChange={(e) =>
                      setForm({ ...form, stream: e.target.value })
                    }
                    className="accent-sky-500"
                  />
                  <span className="text-sm text-slate-300 capitalize">
                    {s}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Score: {form.score}
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={form.score}
              onChange={(e) =>
                setForm({ ...form, score: Number(e.target.value) })
              }
              className="w-full accent-sky-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Tags
          </label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {form.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-slate-700 text-slate-300"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="text-slate-500 hover:text-slate-300"
                  aria-label={`Remove tag ${tag}`}
                >
                  x
                </button>
              </span>
            ))}
          </div>
          <div className="relative">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && tagInput.trim()) {
                  e.preventDefault();
                  addTag(tagInput);
                }
              }}
              className={inputClass}
              placeholder="Add a tag..."
            />
            {tagSuggestions.length > 0 && (
              <div className="absolute z-10 mt-1 w-full bg-slate-800 border border-slate-700 rounded-lg shadow-xl max-h-32 overflow-y-auto">
                {tagSuggestions.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => addTag(tag)}
                    className="w-full text-left px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-700"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Notes
          </label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className={`${inputClass} h-20 resize-none`}
            placeholder="Additional context..."
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-700">
          <div>
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-red-400">Are you sure?</span>
                <Button variant="danger" size="sm" onClick={handleDelete}>
                  Yes, delete
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {nextStatus && (
              <Button
                variant="secondary"
                size="sm"
                onClick={async () => {
                  setForm({ ...form, status: nextStatus });
                  if (ideaId) {
                    await updateIdea({
                      id: ideaId,
                      status: nextStatus,
                    });
                    onClose();
                  }
                }}
              >
                Move to {nextStatus}
              </Button>
            )}
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
