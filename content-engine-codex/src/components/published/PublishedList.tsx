import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convexApi";
import { Badge } from "@/components/ui/Badge";
import {
  PUBLISHED_PLATFORMS,
  PUBLISHED_PLATFORM_LABELS,
  type PublishedPlatform,
} from "@/lib/constants";
import { formatDate } from "@/lib/format";

type PlatformFilter = "all" | PublishedPlatform;
type PublishedSort = "date" | "title";

export function PublishedList() {
  const [search, setSearch] = useState("");
  const [platform, setPlatform] = useState<PlatformFilter>("all");
  const [sort, setSort] = useState<PublishedSort>("date");

  const records = useQuery(api.published.list, {
    search,
    platform: platform === "all" ? undefined : platform,
    sort,
  });

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-md border border-slate-700 bg-dashboard-card p-4">
        <label className="flex min-w-[220px] flex-col gap-1 text-sm text-dashboard-muted">
          Search title
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Search published content by title"
          />
        </label>

        <label className="flex min-w-[180px] flex-col gap-1 text-sm text-dashboard-muted">
          Platform
          <select
            value={platform}
            onChange={(event) => setPlatform(event.target.value as PlatformFilter)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Filter published content by platform"
          >
            <option value="all">All platforms</option>
            {PUBLISHED_PLATFORMS.map((item) => (
              <option key={item} value={item}>
                {PUBLISHED_PLATFORM_LABELS[item]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex min-w-[160px] flex-col gap-1 text-sm text-dashboard-muted">
          Sort
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as PublishedSort)}
            className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
            aria-label="Sort published content"
          >
            <option value="date">Date</option>
            <option value="title">Title</option>
          </select>
        </label>
      </div>

      {!records ? (
        <div className="rounded-md border border-slate-700 bg-dashboard-card p-6 text-dashboard-muted">
          Loading published content…
        </div>
      ) : records.length === 0 ? (
        <div className="rounded-md border border-slate-700 bg-dashboard-card p-6 text-dashboard-muted">
          No published records found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border border-slate-700 bg-dashboard-card">
          <table className="min-w-full divide-y divide-slate-700">
            <thead className="bg-slate-900/70">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Title
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Platform
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Published
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-dashboard-muted">
                  Linked Idea
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {records.map((record) => (
                <tr key={record._id}>
                  <td className="px-3 py-2 text-sm text-dashboard-text">
                    <a href={record.url} target="_blank" rel="noreferrer">
                      {record.title}
                    </a>
                  </td>
                  <td className="px-3 py-2 text-sm text-dashboard-text">
                    <Badge variant="info">{PUBLISHED_PLATFORM_LABELS[record.platform]}</Badge>
                  </td>
                  <td className="px-3 py-2 text-sm text-dashboard-text">
                    {formatDate(record.publishedAt)}
                  </td>
                  <td className="px-3 py-2 text-sm text-dashboard-text">
                    {record.ideaId ? (
                      <span className="font-mono text-xs text-sky-300">{record.ideaId}</span>
                    ) : (
                      <span className="text-dashboard-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
