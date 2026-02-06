import { Button } from "../ui/Button";

export type AppPage = "ideas" | "sources";

interface NavigationProps {
  activePage: AppPage;
  onChange: (page: AppPage) => void;
}

export function Navigation({ activePage, onChange }: NavigationProps) {
  return (
    <nav aria-label="Main navigation" className="flex items-center gap-2">
      <Button
        aria-current={activePage === "ideas" ? "page" : undefined}
        size="sm"
        variant={activePage === "ideas" ? "primary" : "ghost"}
        onClick={() => onChange("ideas")}
      >
        Ideas
      </Button>
      <Button
        aria-current={activePage === "sources" ? "page" : undefined}
        size="sm"
        variant={activePage === "sources" ? "primary" : "ghost"}
        onClick={() => onChange("sources")}
      >
        Sources
      </Button>
    </nav>
  );
}
