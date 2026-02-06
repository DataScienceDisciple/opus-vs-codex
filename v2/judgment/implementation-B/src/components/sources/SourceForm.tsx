import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";

export default function SourceForm({
  sourceId,
  onClose,
}: {
  sourceId: Id<"sources"> | null;
  onClose: () => void;
}) {
  const existing = useQuery(
    api.sources.list,
  );
  const source = existing?.find((s) => s._id === sourceId) ?? null;
  const create = useMutation(api.sources.create);
  const update = useMutation(api.sources.update);

  const [name, setName] = useState("");
  const [type, setType] = useState<"x" | "youtube" | "hn" | "podcast">("x");
  const [handle, setHandle] = useState("");
  const [url, setUrl] = useState("");
  const [priority, setPriority] = useState<"high" | "medium" | "low">("medium");
  const [category, setCategory] = useState<"quick_scan" | "deep_dive" | "">("");
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (source) {
      setName(source.name);
      setType(source.type);
      setHandle(source.handle);
      setUrl(source.url ?? "");
      setPriority(source.priority);
      setCategory(source.category ?? "");
      setActive(source.active);
    }
  }, [source]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !handle.trim()) return;

    const data = {
      name: name.trim(),
      type,
      handle: handle.trim(),
      url: url.trim() || undefined,
      priority,
      category: category || undefined,
      active,
    } as const;

    if (sourceId) {
      await update({ id: sourceId, ...data });
    } else {
      await create(data);
    }
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={sourceId ? "Edit Source" : "New Source"}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Type"
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
            options={[
              { value: "x", label: "X" },
              { value: "youtube", label: "YouTube" },
              { value: "hn", label: "Hacker News" },
              { value: "podcast", label: "Podcast" },
            ]}
          />
          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as typeof priority)}
            options={[
              { value: "high", label: "High" },
              { value: "medium", label: "Medium" },
              { value: "low", label: "Low" },
            ]}
          />
        </div>
        <Input label="Handle" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="@username" required />
        <Input label="URL" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
        <Select
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value as typeof category)}
          options={[
            { value: "", label: "None" },
            { value: "quick_scan", label: "Quick Scan" },
            { value: "deep_dive", label: "Deep Dive" },
          ]}
        />
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="source-active"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="accent-primary"
          />
          <label htmlFor="source-active" className="text-sm text-text">Active</label>
        </div>
        <div className="flex justify-end gap-2 mt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={!name.trim() || !handle.trim()}>
            {sourceId ? "Save" : "Create"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
