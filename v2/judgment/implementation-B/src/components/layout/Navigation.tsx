const tabs = ["ideas", "sources", "published"] as const;
export type Tab = (typeof tabs)[number];

const labels: Record<Tab, string> = {
  ideas: "Ideas",
  sources: "Sources",
  published: "Published",
};

export default function Navigation({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
}) {
  return (
    <nav className="flex gap-1 border-b border-border px-6" aria-label="Main navigation">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`px-4 py-2.5 text-sm font-medium transition-colors ${
            active === tab
              ? "border-b-2 border-primary text-primary"
              : "text-text-secondary hover:text-text"
          }`}
          aria-current={active === tab ? "page" : undefined}
        >
          {labels[tab]}
        </button>
      ))}
    </nav>
  );
}
