import { Sparkles } from "lucide-react";

import { Navigation, type AppPage } from "./Navigation";

interface HeaderProps {
  activePage: AppPage;
  onChangePage: (page: AppPage) => void;
}

export function Header({ activePage, onChangePage }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-700/80 bg-slate-900/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 px-4 py-4 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="rounded-md bg-sky-500/20 p-2 text-sky-300">
            <Sparkles size={18} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-50">Content Engine Dashboard</h1>
            <p className="text-sm text-slate-400">Real-time content pipeline tracking</p>
          </div>
        </div>
        <Navigation activePage={activePage} onChange={onChangePage} />
      </div>
    </header>
  );
}
