import { useState } from "react";
import Header from "./components/layout/Header";
import IdeaBoard from "./components/ideas/IdeaBoard";
import SourcesTable from "./components/sources/SourcesTable";
import PublishedList from "./components/published/PublishedList";

export default function App() {
  const [page, setPage] = useState("ideas");

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      <Header currentPage={page} onNavigate={setPage} />
      <main>
        {page === "ideas" && <IdeaBoard />}
        {page === "sources" && <SourcesTable />}
        {page === "published" && <PublishedList />}
      </main>
    </div>
  );
}
