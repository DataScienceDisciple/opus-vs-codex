import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import Modal from "../ui/Modal";
import Button from "../ui/Button";

interface CreateIdeaModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateIdeaModal({
  open,
  onClose,
}: CreateIdeaModalProps) {
  const createIdea = useMutation(api.ideas.create);

  const [form, setForm] = useState({
    title: "",
    summary: "",
    sourceType: "manual" as string,
    sourceUrl: "",
    stream: "evergreen" as string,
    score: 5,
    tags: "",
    notes: "",
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await createIdea({
        title: form.title.trim(),
        summary: form.summary.trim(),
        sourceType: form.sourceType as Doc<"ideas">["sourceType"],
        sourceUrl: form.sourceUrl || undefined,
        status: "inbox",
        stream: form.stream as Doc<"ideas">["stream"],
        score: form.score,
        tags: form.tags
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        notes: form.notes || undefined,
      });
      setForm({
        title: "",
        summary: "",
        sourceType: "manual",
        sourceUrl: "",
        stream: "evergreen",
        score: 5,
        tags: "",
        notes: "",
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50";

  return (
    <Modal open={open} onClose={onClose} title="New Idea">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Title *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className={inputClass}
            placeholder="What's the idea?"
            required
            autoFocus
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
            placeholder="Brief description..."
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
              <option value="manual">Manual</option>
              <option value="x">X</option>
              <option value="youtube">YouTube</option>
              <option value="hn">Hacker News</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">
              Stream
            </label>
            <select
              value={form.stream}
              onChange={(e) => setForm({ ...form, stream: e.target.value })}
              className={inputClass}
            >
              <option value="evergreen">Evergreen</option>
              <option value="timely">Timely</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Source URL
          </label>
          <input
            type="url"
            value={form.sourceUrl}
            onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })}
            className={inputClass}
            placeholder="https://..."
          />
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

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className={inputClass}
            placeholder="ai, productivity, tools"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">
            Notes
          </label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className={`${inputClass} h-16 resize-none`}
            placeholder="Additional context..."
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
          <Button variant="secondary" type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving || !form.title.trim()}>
            {saving ? "Creating..." : "Create Idea"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
