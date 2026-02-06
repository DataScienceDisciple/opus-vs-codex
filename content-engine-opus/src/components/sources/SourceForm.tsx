import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc } from "../../../convex/_generated/dataModel";
import Button from "../ui/Button";

interface SourceFormProps {
  onClose: () => void;
}

export default function SourceForm({ onClose }: SourceFormProps) {
  const createSource = useMutation(api.sources.create);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    type: "x" as string,
    handle: "",
    url: "",
    priority: "medium" as string,
    category: "" as string,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.handle.trim()) return;
    setSaving(true);
    try {
      await createSource({
        name: form.name.trim(),
        type: form.type as Doc<"sources">["type"],
        handle: form.handle.trim(),
        url: form.url || undefined,
        priority: form.priority as Doc<"sources">["priority"],
        category: form.category
          ? (form.category as "quick_scan" | "deep_dive")
          : undefined,
        active: true,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50";

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-800 rounded-xl border border-slate-700 p-4 mb-4"
    >
      <h3 className="text-sm font-semibold text-slate-200 mb-3">
        Add New Source
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={inputClass}
          placeholder="Name *"
          required
          autoFocus
        />
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className={inputClass}
        >
          <option value="x">X</option>
          <option value="youtube">YouTube</option>
          <option value="hn">Hacker News</option>
          <option value="podcast">Podcast</option>
        </select>
        <input
          type="text"
          value={form.handle}
          onChange={(e) => setForm({ ...form, handle: e.target.value })}
          className={inputClass}
          placeholder="@handle *"
          required
        />
        <input
          type="url"
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
          className={inputClass}
          placeholder="URL (optional)"
        />
        <select
          value={form.priority}
          onChange={(e) => setForm({ ...form, priority: e.target.value })}
          className={inputClass}
        >
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className={inputClass}
        >
          <option value="">No Category</option>
          <option value="quick_scan">Quick Scan</option>
          <option value="deep_dive">Deep Dive</option>
        </select>
      </div>
      <div className="flex justify-end gap-2 mt-3">
        <Button variant="secondary" type="button" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Adding..." : "Add Source"}
        </Button>
      </div>
    </form>
  );
}
