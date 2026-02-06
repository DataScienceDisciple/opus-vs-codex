import { useQuery } from "convex/react";
import { Badge } from "@/components/ui/Badge";
import { api } from "@/convexApi";
import { IDEA_STATUS_LABELS, IDEA_STATUSES } from "@/lib/constants";

export function StatsBar() {
  const stats = useQuery(api.ideas.getStats, {});

  return (
    <section className="border-b border-slate-800 bg-slate-900/40">
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {!stats ? (
          <p className="text-sm text-dashboard-muted">Loading stats…</p>
        ) : (
          <>
            <Badge variant="info">Total Ideas: {stats.totalIdeas}</Badge>
            {IDEA_STATUSES.map((status) => (
              <Badge key={status} variant="default">
                {IDEA_STATUS_LABELS[status]}: {stats.statusCounts[status] ?? 0}
              </Badge>
            ))}
            <Badge variant="warning">Added This Week: {stats.ideasAddedThisWeek}</Badge>
            <Badge variant="success">Published This Month: {stats.publishedThisMonth}</Badge>
          </>
        )}
      </div>
    </section>
  );
}
