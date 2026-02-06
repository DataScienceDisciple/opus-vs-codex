import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Badge from "../ui/Badge";
import Input from "../ui/Input";
import Select from "../ui/Select";

const platformColors: Record<string, "blue" | "red" | "orange"> = {
  medium: "blue",
  youtube: "red",
  both: "orange",
};

export default function PublishedList() {
  const published = useQuery(api.published.list);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");

  const filtered = useMemo(() => {
    if (!published) return [];
    return published
      .filter((p) => {
        if (platformFilter !== "all" && p.platform !== platformFilter) return false;
        if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
      })
      .sort((a, b) => b.publishedAt - a.publishedAt);
  }, [published, search, platformFilter]);

  if (!published) {
    return (
      <div className="flex items-center justify-center h-64 text-text-muted">
        Loading published content...
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-4">
        <h2 className="text-lg font-semibold text-text">Published</h2>
        <div className="flex gap-3 items-end">
          <Input
            label="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles..."
          />
          <Select
            label="Platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            options={[
              { value: "all", label: "All platforms" },
              { value: "medium", label: "Medium" },
              { value: "youtube", label: "YouTube" },
              { value: "both", label: "Both" },
            ]}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center text-text-muted">
          {published.length === 0
            ? "No published content yet."
            : "No results match your filters."}
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="flex items-center gap-4 px-4 py-3 border-b border-border last:border-0 hover:bg-card/50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-primary hover:text-primary-hover transition-colors truncate block"
                >
                  {item.title}
                </a>
              </div>
              <Badge color={platformColors[item.platform]}>
                {item.platform}
              </Badge>
              <span className="text-xs text-text-muted whitespace-nowrap">
                {new Date(item.publishedAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
