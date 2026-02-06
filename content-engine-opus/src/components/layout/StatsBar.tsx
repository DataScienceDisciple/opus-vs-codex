import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Badge from "../ui/Badge";

export default function StatsBar() {
  const stats = useQuery(api.ideas.stats);

  if (!stats) {
    return (
      <div className="flex items-center gap-6 px-6 py-3 bg-slate-800/50 border-b border-slate-700/50 animate-pulse">
        <div className="h-4 w-20 bg-slate-700 rounded" />
        <div className="h-4 w-32 bg-slate-700 rounded" />
        <div className="h-4 w-24 bg-slate-700 rounded" />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-6 px-6 py-3 bg-slate-800/50 border-b border-slate-700/50 text-sm">
      <div className="flex items-center gap-2">
        <span className="text-slate-400">Total:</span>
        <span className="font-semibold text-slate-200">{stats.total}</span>
      </div>

      <div className="flex items-center gap-2">
        {(
          [
            ["inbox", "sky"],
            ["considering", "yellow"],
            ["writing", "orange"],
            ["published", "green"],
          ] as const
        ).map(([status, color]) => (
          <Badge key={status} color={color}>
            {status}: {stats.byStatus[status] || 0}
          </Badge>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-slate-400">This week:</span>
        <span className="font-semibold text-sky-400">
          +{stats.addedThisWeek}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-slate-400">Published this month:</span>
        <span className="font-semibold text-green-400">
          {stats.publishedThisMonth}
        </span>
      </div>
    </div>
  );
}
