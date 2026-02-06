import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

export default function CreateIdeaModal({ onClose }: { onClose: () => void }) {
  const create = useMutation(api.ideas.create);
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [sourceType, setSourceType] = useState<"x" | "youtube" | "hn" | "manual">("manual");
  const [sourceUrl, setSourceUrl] = useState("");
  const [stream, setStream] = useState<"timely" | "evergreen">("evergreen");
  const [score, setScore] = useState(5);
  const [tags, setTags] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await create({
      title: title.trim(),
      summary: summary.trim(),
      sourceType,
      sourceUrl: sourceUrl.trim() || undefined,
      status: "inbox",
      stream,
      score,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    });
    onClose();
  };

  return (
    <Modal open onClose={onClose} title="New Idea">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Summary</label>
          <textarea
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text placeholder:text-text-muted focus:border-primary focus:outline-none transition-colors min-h-[80px]"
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
          <Input label="Source URL" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://..." />
        </div>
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
        <div className="flex justify-end gap-2 mt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!title.trim()}>Create</Button>
        </div>
      </form>
    </Modal>
  );
}
