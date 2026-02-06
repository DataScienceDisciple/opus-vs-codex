import { cn } from "@/lib/cn";

type Page = "ideas" | "sources" | "published";

type NavigationProps = {
  current: Page;
  onChange: (page: Page) => void;
};

const tabs: Array<{ id: Page; label: string }> = [
  { id: "ideas", label: "Ideas" },
  { id: "sources", label: "Sources" },
  { id: "published", label: "Published" },
];

export function Navigation({ current, onChange }: NavigationProps) {
  return (
    <nav aria-label="Primary" className="border-b border-slate-800 bg-slate-900/30">
      <div className="mx-auto flex w-full max-w-[1400px] gap-2 px-4 py-3 sm:px-6 lg:px-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-semibold transition-colors duration-200",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashboard-primary",
              current === tab.id
                ? "bg-dashboard-primary text-white"
                : "bg-slate-800 text-dashboard-muted hover:bg-slate-700 hover:text-dashboard-text",
            )}
            aria-current={current === tab.id ? "page" : undefined}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
