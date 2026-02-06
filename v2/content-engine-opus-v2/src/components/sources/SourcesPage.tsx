import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import SourcesTable from "./SourcesTable";
import SourceForm from "./SourceForm";
import Button from "../ui/Button";

export default function SourcesPage() {
  const sources = useQuery(api.sources.list);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<Id<"sources"> | null>(null);

  if (!sources) {
    return (
      <div className="flex items-center justify-center h-64 text-text-muted">
        Loading sources...
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-text">Sources</h2>
        <Button onClick={() => { setEditingId(null); setShowForm(true); }}>
          + Add Source
        </Button>
      </div>

      {sources.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center text-text-muted">
          No sources yet. Add one to get started.
        </div>
      ) : (
        <SourcesTable
          sources={sources}
          onEdit={(id) => { setEditingId(id); setShowForm(true); }}
        />
      )}

      {showForm && (
        <SourceForm
          sourceId={editingId}
          onClose={() => { setShowForm(false); setEditingId(null); }}
        />
      )}
    </div>
  );
}
