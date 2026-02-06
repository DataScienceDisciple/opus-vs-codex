import { useState } from "react";
import Header from "./components/layout/Header";
import Navigation, { type Tab } from "./components/layout/Navigation";
import StatsBar from "./components/layout/StatsBar";
import IdeaBoard from "./components/ideas/IdeaBoard";
import SourcesPage from "./components/sources/SourcesPage";
import PublishedList from "./components/published/PublishedList";

export default function App() {
  const [tab, setTab] = useState<Tab>("ideas");

  return (
    <div className="min-h-screen bg-surface">
      <Header />
      <Navigation active={tab} onChange={setTab} />
      <StatsBar />
      <main className="p-6">
        {tab === "ideas" && <IdeaBoard />}
        {tab === "sources" && <SourcesPage />}
        {tab === "published" && <PublishedList />}
      </main>
    </div>
  );
}
