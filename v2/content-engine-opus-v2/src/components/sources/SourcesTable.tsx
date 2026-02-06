import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Doc, Id } from "../../../convex/_generated/dataModel";
import { useState } from "react";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Toggle from "../ui/Toggle";

const typeIcons: Record<string, string> = {
  x: "𝕏",
  youtube: "▶",
  hn: "Y",
  podcast: "🎙",
};

const priorityColors: Record<string, "red" | "yellow" | "gray"> = {
  high: "red",
  medium: "yellow",
  low: "gray",
};

export default function SourcesTable({
  sources,
  onEdit,
}: {
  sources: Doc<"sources">[];
  onEdit: (id: Id<"sources">) => void;
}) {
  const toggleActive = useMutation(api.sources.toggleActive);
  const remove = useMutation(api.sources.remove);
  const [deletingId, setDeletingId] = useState<Id<"sources"> | null>(null);

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-card text-left text-text-secondary">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Handle</th>
            <th className="px-4 py-3 font-medium">Priority</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 font-medium">Active</th>
            <th className="px-4 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sources.map((source) => (
            <tr key={source._id} className="border-b border-border last:border-0 hover:bg-card/50 transition-colors">
              <td className="px-4 py-3 font-medium text-text">{source.name}</td>
              <td className="px-4 py-3">
                <span className="text-base" title={source.type}>
                  {typeIcons[source.type]}
                </span>
              </td>
              <td className="px-4 py-3 text-text-secondary">{source.handle}</td>
              <td className="px-4 py-3">
                <Badge color={priorityColors[source.priority]}>{source.priority}</Badge>
              </td>
              <td className="px-4 py-3 text-text-secondary">
                {source.category ? source.category.replace("_", " ") : "—"}
              </td>
              <td className="px-4 py-3">
                <Toggle
                  checked={source.active}
                  onChange={() => toggleActive({ id: source._id })}
                  label={`Toggle ${source.name} active status`}
                />
              </td>
              <td className="px-4 py-3">
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(source._id)}>
                    Edit
                  </Button>
                  {deletingId === source._id ? (
                    <div className="flex gap-1 items-center">
                      <Button variant="danger" size="sm" onClick={() => { remove({ id: source._id }); setDeletingId(null); }}>
                        Confirm
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeletingId(null)}>
                        No
                      </Button>
                    </div>
                  ) : (
                    <Button variant="ghost" size="sm" onClick={() => setDeletingId(source._id)}>
                      Delete
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
