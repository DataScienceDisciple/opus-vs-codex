import { useQuery } from "convex/react";
import { useMemo, useState } from "react";

import { Header } from "./components/layout/Header";
import { type AppPage } from "./components/layout/Navigation";
import { StatsBar } from "./components/layout/StatsBar";
import { IdeaBoard } from "./components/ideas/IdeaBoard";
import { SourcesTable } from "./components/sources/SourcesTable";
import { api } from "./lib/api";
import { getPeriodBoundaries } from "./lib/date";
import type { DashboardStats } from "./lib/types";

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>("ideas");

  const statsArgs = useMemo(() => getPeriodBoundaries(), []);
  const stats = useQuery(api.stats.getDashboardStats, statsArgs) as DashboardStats | undefined;

  return (
    <div className="pb-8">
      <Header activePage={activePage} onChangePage={setActivePage} />
      <StatsBar stats={stats} />

      <main className="mx-auto mt-5 w-full max-w-[1400px] px-4 lg:px-8">
        {activePage === "ideas" ? <IdeaBoard /> : <SourcesTable />}
      </main>
    </div>
  );
}
