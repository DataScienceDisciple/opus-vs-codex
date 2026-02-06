import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  IDEA_SOURCE_TYPES,
  IDEA_SOURCE_LABELS,
  IDEA_STATUSES,
  IDEA_STATUS_LABELS,
  IDEA_STREAMS,
  IDEA_STREAM_LABELS,
  type IdeaSourceType,
  type IdeaStatus,
  type IdeaStream,
} from "@/lib/constants";
import type { Idea } from "@/types";

export type IdeaFormValue = {
  title: string;
  summary: string;
  sourceType: IdeaSourceType;
  sourceUrl: string;
  status: IdeaStatus;
  stream: IdeaStream;
  score: number;
  tags: string[];
  notes: string;
};

type IdeaModalProps = {
  open: boolean;
  mode: "create" | "edit";
  idea: Idea | null;
  existingTags: string[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (value: IdeaFormValue) => Promise<void>;
  onDelete?: () => Promise<void>;
  onMoveToNext?: () => Promise<void>;
};

function defaultIdeaValue(): IdeaFormValue {
  return {
    title: "",
    summary: "",
    sourceType: "manual",
    sourceUrl: "",
    status: "inbox",
    stream: "timely",
    score: 5,
    tags: [],
    notes: "",
  };
}

function toFormValue(idea: Idea | null): IdeaFormValue {
  if (!idea) {
    return defaultIdeaValue();
  }

  return {
    title: idea.title,
    summary: idea.summary,
    sourceType: idea.sourceType,
    sourceUrl: idea.sourceUrl ?? "",
    status: idea.status,
    stream: idea.stream,
    score: idea.score,
    tags: idea.tags,
    notes: idea.notes ?? "",
  };
}

function normalizeTags(value: string) {
  return Array.from(
    new Set(
      value
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag.length > 0),
    ),
  );
}

export function IdeaModal({
  open,
  mode,
  idea,
  existingTags,
  isSubmitting,
  onClose,
  onSubmit,
  onDelete,
  onMoveToNext,
}: IdeaModalProps) {
  const [form, setForm] = useState<IdeaFormValue>(defaultIdeaValue());
  const [tagsText, setTagsText] = useState("");

  useEffect(() => {
    if (!open) {
      return;
    }

    const next = toFormValue(idea);
    setForm(next);
    setTagsText(next.tags.join(", "));
  }, [idea, open]);

  const title = mode === "create" ? "Create Idea" : "Edit Idea";
  const sourceHref = useMemo(() => {
    if (!form.sourceUrl) {
      return "";
    }
    try {
      return new URL(form.sourceUrl).toString();
    } catch {
      return "";
    }
  }, [form.sourceUrl]);

  const updateField = <K extends keyof IdeaFormValue>(field: K, value: IdeaFormValue[K]) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    await onSubmit({
      ...form,
      tags: normalizeTags(tagsText),
    });
  };

  const handleDelete = async () => {
    if (!onDelete) {
      return;
    }

    const confirmed = window.confirm("Delete this idea?");
    if (!confirmed) {
      return;
    }

    await onDelete();
  };

  const footer = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex gap-2">
        {mode === "edit" ? (
          <>
            <Button variant="danger" onClick={() => void handleDelete()} disabled={isSubmitting}>
              Delete
            </Button>
            {onMoveToNext ? (
              <Button
                variant="secondary"
                onClick={() => void onMoveToNext()}
                disabled={isSubmitting}
              >
                Move To Next Status
              </Button>
            ) : null}
          </>
        ) : null}
      </div>
      <div className="ml-auto flex gap-2">
        <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button onClick={() => void handleSubmit()} disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save Changes"}
        </Button>
      </div>
    </div>
  );

  return (
    <Modal open={open} onClose={onClose} title={title} footer={footer}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-dashboard-muted sm:col-span-2">
          Title
          <input
            type="text"
            value={form.title}
            onChange={(event) => updateField("title", event.target.value)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Idea title"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted sm:col-span-2">
          Summary
          <textarea
            value={form.summary}
            onChange={(event) => updateField("summary", event.target.value)}
            rows={3}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Idea summary"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted">
          Source Type
          <select
            value={form.sourceType}
            onChange={(event) =>
              updateField("sourceType", event.target.value as IdeaSourceType)
            }
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Idea source type"
          >
            {IDEA_SOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {IDEA_SOURCE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted">
          Status
          <select
            value={form.status}
            onChange={(event) => updateField("status", event.target.value as IdeaStatus)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Idea status"
          >
            {IDEA_STATUSES.map((status) => (
              <option key={status} value={status}>
                {IDEA_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted sm:col-span-2">
          Source URL
          <input
            type="text"
            value={form.sourceUrl}
            onChange={(event) => updateField("sourceUrl", event.target.value)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Idea source URL"
          />
          {sourceHref ? (
            <a href={sourceHref} target="_blank" rel="noreferrer" className="text-xs text-sky-300">
              Open source
            </a>
          ) : null}
        </label>

        <fieldset className="sm:col-span-2">
          <legend className="mb-1 text-sm text-dashboard-muted">Stream</legend>
          <div className="flex flex-wrap gap-3">
            {IDEA_STREAMS.map((stream) => (
              <label key={stream} className="flex items-center gap-2 text-sm text-dashboard-text">
                <input
                  type="radio"
                  name="idea-stream"
                  checked={form.stream === stream}
                  onChange={() => updateField("stream", stream)}
                />
                {IDEA_STREAM_LABELS[stream]}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted sm:col-span-2">
          Score ({form.score})
          <input
            type="range"
            min={1}
            max={10}
            value={form.score}
            onChange={(event) => updateField("score", Number(event.target.value))}
            aria-label="Idea score"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted sm:col-span-2">
          Tags
          <input
            type="text"
            list="idea-tag-suggestions"
            value={tagsText}
            onChange={(event) => setTagsText(event.target.value)}
            placeholder="Comma-separated tags"
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Idea tags"
          />
          <datalist id="idea-tag-suggestions">
            {existingTags.map((tag) => (
              <option key={tag} value={tag} />
            ))}
          </datalist>
        </label>

        <label className="flex flex-col gap-1 text-sm text-dashboard-muted sm:col-span-2">
          Notes
          <textarea
            value={form.notes}
            onChange={(event) => updateField("notes", event.target.value)}
            rows={4}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Idea notes"
          />
        </label>
      </div>
    </Modal>
  );
}
