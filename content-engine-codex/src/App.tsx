import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Navigation } from "@/components/layout/Navigation";
import { StatsBar } from "@/components/layout/StatsBar";
import { IdeaBoard } from "@/components/ideas/IdeaBoard";
import { SourcesTable } from "@/components/sources/SourcesTable";
import { PublishedList } from "@/components/published/PublishedList";

type Page = "ideas" | "sources" | "published";

function App() {
  const [page, setPage] = useState<Page>("ideas");

  return (
    <div className="min-h-screen bg-dashboard-bg text-dashboard-text">
      <Header />
      <Navigation current={page} onChange={setPage} />
      <StatsBar />
      <main className="mx-auto w-full max-w-[1400px] px-4 pb-8 pt-6 sm:px-6 lg:px-8">
        {page === "ideas" && <IdeaBoard />}
        {page === "sources" && <SourcesTable />}
        {page === "published" && <PublishedList />}
      </main>
    </div>
  );
}

export default App;
