import { BarChart3, CalendarDays, CheckCircle2, Lightbulb } from "lucide-react";

import { IDEA_STATUS_LABELS } from "../../lib/constants";
import type { DashboardStats } from "../../lib/types";
import { Badge } from "../ui/Badge";
import { Card } from "../ui/Card";

interface StatsBarProps {
  stats: DashboardStats | undefined;
}

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <section aria-label="Dashboard stats" className="mx-auto mt-4 w-full max-w-[1400px] px-4 lg:px-8">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-3">
          <div className="flex items-center gap-2 text-slate-300">
            <Lightbulb size={16} />
            <span className="text-sm">Total Ideas</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-50">{stats?.totalIdeas ?? "-"}</p>
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 text-slate-300">
            <BarChart3 size={16} />
            <span className="text-sm">Ideas by Status</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {Object.entries(IDEA_STATUS_LABELS).map(([status, label]) => (
              <Badge key={status} variant="default">
                {label}: {stats?.ideasByStatus[status as keyof DashboardStats["ideasByStatus"]] ?? 0}
              </Badge>
            ))}
          </div>
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 text-slate-300">
            <CalendarDays size={16} />
            <span className="text-sm">Ideas Added This Week</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-50">{stats?.ideasAddedThisWeek ?? "-"}</p>
        </Card>

        <Card className="p-3">
          <div className="flex items-center gap-2 text-slate-300">
            <CheckCircle2 size={16} />
            <span className="text-sm">Published This Month</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-50">{stats?.publishedThisMonth ?? "-"}</p>
        </Card>
      </div>
    </section>
  );
}
