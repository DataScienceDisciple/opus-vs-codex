import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export default function StatsBar() {
  const stats = useQuery(api.ideas.getStats);

  if (!stats) {
    return (
      <div className="border-b border-border px-6 py-3">
        <div className="flex gap-6 text-sm text-text-muted animate-pulse">
          Loading stats...
        </div>
      </div>
    );
  }

  const items = [
    { label: "Total Ideas", value: stats.total },
    { label: "Inbox", value: stats.byStatus.inbox },
    { label: "Considering", value: stats.byStatus.considering },
    { label: "Writing", value: stats.byStatus.writing },
    { label: "Published", value: stats.byStatus.published },
    { label: "This Week", value: stats.addedThisWeek },
    { label: "Published This Month", value: stats.publishedThisMonth },
  ];

  return (
    <div className="border-b border-border px-6 py-3">
      <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
        {items.map((item) => (
          <span key={item.label} className="text-text-secondary">
            {item.label}:{" "}
            <span className="font-semibold text-text">{item.value}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
