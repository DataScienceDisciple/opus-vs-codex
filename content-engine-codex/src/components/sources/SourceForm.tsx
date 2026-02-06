import { useState } from "react";
import { Button } from "@/components/ui/Button";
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

type SourceFormValue = {
  name: string;
  type: SourceType;
  handle: string;
  url: string;
  priority: SourcePriority;
  category: SourceCategory | "";
  active: boolean;
};

type SourceFormProps = {
  isSubmitting: boolean;
  onSubmit: (value: SourceFormValue) => Promise<void>;
};

const initialValue: SourceFormValue = {
  name: "",
  type: "x",
  handle: "",
  url: "",
  priority: "medium",
  category: "",
  active: true,
};

export function SourceForm({ isSubmitting, onSubmit }: SourceFormProps) {
  const [form, setForm] = useState<SourceFormValue>(initialValue);

  const updateField = <K extends keyof SourceFormValue>(
    field: K,
    value: SourceFormValue[K],
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit(form);
    setForm(initialValue);
  };

  return (
    <form
      onSubmit={(event) => void handleSubmit(event)}
      className="mb-4 rounded-md border border-slate-700 bg-dashboard-card p-4"
    >
      <h2 className="mb-3 text-base font-semibold text-dashboard-text">Add Source</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm text-dashboard-muted">
          Name
          <input
            type="text"
            value={form.name}
            onChange={(event) => updateField("name", event.target.value)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            required
            aria-label="Source name"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted">
          Type
          <select
            value={form.type}
            onChange={(event) => updateField("type", event.target.value as SourceType)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Source type"
          >
            {SOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {SOURCE_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted">
          Handle
          <input
            type="text"
            value={form.handle}
            onChange={(event) => updateField("handle", event.target.value)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            required
            aria-label="Source handle"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted">
          URL
          <input
            type="text"
            value={form.url}
            onChange={(event) => updateField("url", event.target.value)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Source URL"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted">
          Priority
          <select
            value={form.priority}
            onChange={(event) =>
              updateField("priority", event.target.value as SourcePriority)
            }
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Source priority"
          >
            {SOURCE_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {SOURCE_PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted">
          Category
          <select
            value={form.category}
            onChange={(event) =>
              updateField("category", event.target.value as SourceCategory | "")
            }
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Source category"
          >
            <option value="">None</option>
            {SOURCE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {SOURCE_CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-dashboard-muted">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(event) => updateField("active", event.target.checked)}
            aria-label="Source active"
          />
          Active
        </label>

        <div className="sm:col-span-2 lg:col-span-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Add Source"}
          </Button>
        </div>
      </div>
    </form>
  );
}
