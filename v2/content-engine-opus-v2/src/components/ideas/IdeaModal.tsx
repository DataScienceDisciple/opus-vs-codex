import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

const statusOrder = ["inbox", "considering", "writing", "published"] as const;
type Status = (typeof statusOrder)[number] | "rejected";

export default function IdeaModal({
  ideaId,
  onClose,
}: {
  ideaId: Id<"ideas">;
  onClose: () => void;
}) {
  const idea = useQuery(api.ideas.get, { id: ideaId });
  const update = useMutation(api.ideas.update);
  const remove = useMutation(api.ideas.remove);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [sourceType, setSourceType] = useState<"x" | "youtube" | "hn" | "manual">("manual");
  const [sourceUrl, setSourceUrl] = useState("");
  const [status, setStatus] = useState<Status>("inbox");
  const [stream, setStream] = useState<"timely" | "evergreen">("evergreen");
  const [score, setScore] = useState(5);
  const [tags, setTags] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (idea) {
      setTitle(idea.title);
      setSummary(idea.summary);
      setSourceType(idea.sourceType);
      setSourceUrl(idea.sourceUrl ?? "");
      setStatus(idea.status);
      setStream(idea.stream);
      setScore(idea.score);
      setTags(idea.tags.join(", "));
      setNotes(idea.notes ?? "");
    }
  }, [idea]);

  if (!idea) {
    return (
      <Modal open onClose={onClose} title="Loading...">
        <div className="py-8 text-center text-text-muted">Loading idea...</div>
      </Modal>
    );
  }

  const handleSave = async () => {
    await update({
      id: ideaId,
      title: title.trim(),
      summary: summary.trim(),
      sourceType,
      sourceUrl: sourceUrl.trim() || undefined,
      status,
      stream,
      score,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const handleDelete = async () => {
    await remove({ id: ideaId });
    onClose();
  };

  const handleMoveNext = async () => {
    const currentIdx = statusOrder.indexOf(status as (typeof statusOrder)[number]);
    if (currentIdx >= 0 && currentIdx < statusOrder.length - 1) {
      const nextStatus = statusOrder[currentIdx + 1];
      await update({ id: ideaId, status: nextStatus });
      onClose();
    }
  };

  const canMoveNext =
    statusOrder.indexOf(status as (typeof statusOrder)[number]) >= 0 &&
    statusOrder.indexOf(status as (typeof statusOrder)[number]) < statusOrder.length - 1;

  return (
    <Modal open onClose={onClose} title="Edit Idea">
      <div className="flex flex-col gap-3">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Summary</label>
          <textarea
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:outline-none transition-colors min-h-[80px]"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Source"
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value as typeof sourceType)}
            options={[
              { value: "manual", label: "Manual" },
              { value: "x", label: "X" },
              { value: "youtube", label: "YouTube" },
              { value: "hn", label: "Hacker News" },
            ]}
          />
          <Select
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as Status)}
            options={[
              { value: "inbox", label: "Inbox" },
              { value: "considering", label: "Considering" },
              { value: "writing", label: "Writing" },
              { value: "published", label: "Published" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
        </div>
        <Input label="Source URL" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." />
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Stream</label>
          <div className="flex gap-4">
            {(["evergreen", "timely"] as const).map((s) => (
              <label key={s} className="flex items-center gap-2 text-sm text-text cursor-pointer">
                <input
                  type="radio"
                  name="stream"
                  value={s}
                  checked={stream === s}
                  onChange={() => setStream(s)}
                  className="accent-primary"
                />
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </label>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">
            Score: {score}
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={score}
            onChange={(e) => setScore(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
        <Input label="Tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="comma, separated, tags" />
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Notes</label>
          <textarea
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text focus:border-primary focus:outline-none transition-colors min-h-[60px]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        <div className="flex items-center justify-between mt-2">
          <div>
            {!confirmDelete ? (
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                Delete
              </Button>
            ) : (
              <div className="flex gap-2 items-center">
                <span className="text-xs text-danger">Are you sure?</span>
                <Button variant="danger" size="sm" onClick={handleDelete}>Yes, delete</Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>Cancel</Button>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            {canMoveNext && (
              <Button variant="secondary" size="sm" onClick={handleMoveNext}>
                Move to {statusOrder[statusOrder.indexOf(status as (typeof statusOrder)[number]) + 1]}
              </Button>
            )}
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
