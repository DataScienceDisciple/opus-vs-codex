import { useEffect, useState, type FormEvent } from "react";

import { SOURCE_PRIORITIES, SOURCE_TYPES } from "../../lib/constants";
import type { Source, SourceCategory, SourceId, SourcePriority, SourceType } from "../../lib/types";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

export interface SourceFormValues {
  name: string;
  type: SourceType;
  handle: string;
  url?: string;
  priority: SourcePriority;
  category?: SourceCategory;
  active: boolean;
}

interface SourceFormProps {
  open: boolean;
  mode: "create" | "edit";
  source?: Source;
  onClose: () => void;
  onCreate: (values: SourceFormValues) => Promise<void>;
  onUpdate: (sourceId: SourceId, values: SourceFormValues) => Promise<void>;
}

const DEFAULT_VALUES: SourceFormValues = {
  name: "",
  type: "x",
  handle: "",
  url: "",
  priority: "medium",
  category: undefined,
  active: true,
};

function toFormValues(source: Source): SourceFormValues {
  return {
    name: source.name,
    type: source.type,
    handle: source.handle,
    url: source.url,
    priority: source.priority,
    category: source.category,
    active: source.active,
  };
}

export function SourceForm({ open, mode, source, onClose, onCreate, onUpdate }: SourceFormProps) {
  const [values, setValues] = useState<SourceFormValues>(DEFAULT_VALUES);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (mode === "edit" && source) {
      setValues(toFormValues(source));
      return;
    }

    setValues(DEFAULT_VALUES);
  }, [mode, source, open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmitting(true);
    const payload: SourceFormValues = {
      ...values,
      name: values.name.trim(),
      handle: values.handle.trim(),
      url: values.url?.trim() || undefined,
      category: values.category || undefined,
    };

    try {
      if (mode === "create") {
        await onCreate(payload);
      } else if (source) {
        await onUpdate(source._id, payload);
      }
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      footer={
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={isSubmitting} size="sm" type="submit" form="source-form">
            {mode === "create" ? "Add Source" : "Save Source"}
          </Button>
        </div>
      }
      open={open}
      title={mode === "create" ? "Add Source" : "Edit Source"}
      onClose={onClose}
    >
      <form className="space-y-3" id="source-form" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Name
          <input
            required
            className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
            value={values.name}
            onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Type
            <select
              className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
              value={values.type}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  type: event.target.value as SourceType,
                }))
              }
            >
              {SOURCE_TYPES.map((sourceType) => (
                <option key={sourceType} value={sourceType}>
                  {sourceType}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Handle
            <input
              required
              className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
              value={values.handle}
              onChange={(event) => setValues((current) => ({ ...current, handle: event.target.value }))}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-slate-300">
            URL
            <input
              className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
              placeholder="https://"
              value={values.url}
              onChange={(event) => setValues((current) => ({ ...current, url: event.target.value }))}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Priority
            <select
              className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
              value={values.priority}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  priority: event.target.value as SourcePriority,
                }))
              }
            >
              {SOURCE_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Category
          <select
            className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
            value={values.category ?? ""}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                category: (event.target.value || undefined) as SourceCategory | undefined,
              }))
            }
          >
            <option value="">None</option>
            <option value="quick_scan">quick_scan</option>
            <option value="deep_dive">deep_dive</option>
          </select>
        </label>

        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            checked={values.active}
            className="h-4 w-4 accent-sky-500"
            type="checkbox"
            onChange={(event) => setValues((current) => ({ ...current, active: event.target.checked }))}
          />
          Active
        </label>
      </form>
    </Modal>
  );
}
