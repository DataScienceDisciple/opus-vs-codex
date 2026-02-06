import { useEffect, useMemo, useState, type FormEvent } from "react";

import {
  ALL_IDEA_STATUSES,
  IDEA_SOURCE_TYPES,
  IDEA_STATUS_LABELS,
  IDEA_STREAMS,
  NEXT_STATUS,
} from "../../lib/constants";
import type { Idea, IdeaId, IdeaSourceType, IdeaStatus, IdeaStream } from "../../lib/types";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

export interface IdeaFormValues {
  title: string;
  summary: string;
  sourceType: IdeaSourceType;
  sourceUrl?: string;
  status: IdeaStatus;
  stream: IdeaStream;
  score: number;
  tags: string[];
  notes?: string;
}

interface IdeaModalProps {
  open: boolean;
  mode: "create" | "edit";
  idea?: Idea;
  existingTags: string[];
  onClose: () => void;
  onCreate: (values: IdeaFormValues) => Promise<void>;
  onUpdate: (ideaId: IdeaId, values: IdeaFormValues) => Promise<void>;
  onDelete: (ideaId: IdeaId) => Promise<void>;
  onMoveNext: (ideaId: IdeaId, status: IdeaStatus) => Promise<void>;
}

const DEFAULT_VALUES: IdeaFormValues = {
  title: "",
  summary: "",
  sourceType: "manual",
  sourceUrl: "",
  status: "inbox",
  stream: "evergreen",
  score: 6,
  tags: [],
  notes: "",
};

function toFormValues(idea: Idea): IdeaFormValues {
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

function parseTags(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 20);
}

export function IdeaModal({
  open,
  mode,
  idea,
  existingTags,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
  onMoveNext,
}: IdeaModalProps) {
  const [formValues, setFormValues] = useState<IdeaFormValues>(DEFAULT_VALUES);
  const [tagsInput, setTagsInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (mode === "edit" && idea) {
      const parsed = toFormValues(idea);
      setFormValues(parsed);
      setTagsInput(parsed.tags.join(", "));
      return;
    }

    setFormValues(DEFAULT_VALUES);
    setTagsInput("");
  }, [mode, idea, open]);

  const nextStatus = useMemo(() => {
    if (mode !== "edit" || !idea) {
      return undefined;
    }

    return NEXT_STATUS[idea.status];
  }, [mode, idea]);

  const title = mode === "create" ? "Add Idea" : "Edit Idea";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formValues.title.trim()) {
      return;
    }

    setIsSubmitting(true);

    const payload: IdeaFormValues = {
      ...formValues,
      title: formValues.title.trim(),
      summary: formValues.summary.trim(),
      sourceUrl: formValues.sourceUrl?.trim() || undefined,
      notes: formValues.notes?.trim() || undefined,
      tags: parseTags(tagsInput),
    };

    try {
      if (mode === "create") {
        await onCreate(payload);
      } else if (idea) {
        await onUpdate(idea._id, payload);
      }
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const footer = (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {mode === "edit" && idea ? (
        <Button
          size="sm"
          variant="danger"
          onClick={async () => {
            if (!window.confirm("Delete this idea? This cannot be undone.")) {
              return;
            }
            setIsSubmitting(true);
            try {
              await onDelete(idea._id);
              onClose();
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          Delete
        </Button>
      ) : null}

      {mode === "edit" && idea && nextStatus ? (
        <Button
          size="sm"
          variant="secondary"
          onClick={async () => {
            setIsSubmitting(true);
            try {
              await onMoveNext(idea._id, nextStatus);
              onClose();
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          Move to {IDEA_STATUS_LABELS[nextStatus]}
        </Button>
      ) : null}

      <Button size="sm" variant="ghost" onClick={onClose}>
        Cancel
      </Button>
      <Button disabled={isSubmitting} size="sm" type="submit" form="idea-form">
        {mode === "create" ? "Create Idea" : "Save Changes"}
      </Button>
    </div>
  );

  return (
    <Modal footer={footer} open={open} title={title} onClose={onClose}>
      <form className="space-y-3" id="idea-form" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Title
          <input
            required
            className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
            value={formValues.title}
            onChange={(event) => setFormValues((current) => ({ ...current, title: event.target.value }))}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Summary
          <textarea
            className="min-h-24 rounded-md border border-slate-700 bg-slate-800 px-3 py-2"
            value={formValues.summary}
            onChange={(event) => setFormValues((current) => ({ ...current, summary: event.target.value }))}
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Source Type
            <select
              className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
              value={formValues.sourceType}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  sourceType: event.target.value as IdeaSourceType,
                }))
              }
            >
              {IDEA_SOURCE_TYPES.map((sourceType) => (
                <option key={sourceType} value={sourceType}>
                  {sourceType}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Source URL
            <input
              className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
              placeholder="https://"
              value={formValues.sourceUrl}
              onChange={(event) => setFormValues((current) => ({ ...current, sourceUrl: event.target.value }))}
            />
          </label>

          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Status
            <select
              className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
              value={formValues.status}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  status: event.target.value as IdeaStatus,
                }))
              }
            >
              {ALL_IDEA_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {IDEA_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 text-sm text-slate-300">
            Stream
            <select
              className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
              value={formValues.stream}
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  stream: event.target.value as IdeaStream,
                }))
              }
            >
              {IDEA_STREAMS.map((stream) => (
                <option key={stream} value={stream}>
                  {stream}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Score ({formValues.score})
          <input
            className="accent-sky-500"
            max={10}
            min={1}
            step={1}
            type="range"
            value={formValues.score}
            onChange={(event) =>
              setFormValues((current) => ({
                ...current,
                score: Number(event.target.value),
              }))
            }
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Tags (comma separated)
          <input
            className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
            list="idea-tags-list"
            placeholder="ai, growth, writing"
            value={tagsInput}
            onChange={(event) => setTagsInput(event.target.value)}
          />
        </label>

        <datalist id="idea-tags-list">
          {existingTags.map((tag) => (
            <option key={tag} value={tag} />
          ))}
        </datalist>

        <label className="flex flex-col gap-1 text-sm text-slate-300">
          Notes
          <textarea
            className="min-h-20 rounded-md border border-slate-700 bg-slate-800 px-3 py-2"
            value={formValues.notes}
            onChange={(event) => setFormValues((current) => ({ ...current, notes: event.target.value }))}
          />
        </label>
      </form>
    </Modal>
  );
}
