import { Button } from "@/components/ui/Button";
import {
  IDEA_STATUSES,
  IDEA_STREAMS,
  IDEA_STATUS_LABELS,
  IDEA_STREAM_LABELS,
  type IdeaStatus,
  type IdeaStream,
} from "@/lib/constants";

type IdeaSort = "score" | "date" | "title";

type IdeaFiltersProps = {
  status: "all" | IdeaStatus;
  stream: "all" | IdeaStream;
  sort: IdeaSort;
  onStatusChange: (value: "all" | IdeaStatus) => void;
  onStreamChange: (value: "all" | IdeaStream) => void;
  onSortChange: (value: IdeaSort) => void;
  onAddIdea: () => void;
};

export function IdeaFilters({
  status,
  stream,
  sort,
  onStatusChange,
  onStreamChange,
  onSortChange,
  onAddIdea,
}: IdeaFiltersProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end gap-3 rounded-md border border-slate-700 bg-dashboard-card p-4">
      <label className="flex min-w-[160px] flex-col gap-1 text-sm text-dashboard-muted">
        Status
        <select
          className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
          value={status}
          onChange={(event) => onStatusChange(event.target.value as "all" | IdeaStatus)}
          aria-label="Filter ideas by status"
        >
          <option value="all">All statuses</option>
          {IDEA_STATUSES.map((item) => (
            <option key={item} value={item}>
              {IDEA_STATUS_LABELS[item]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-[160px] flex-col gap-1 text-sm text-dashboard-muted">
        Stream
        <select
          className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
          value={stream}
          onChange={(event) => onStreamChange(event.target.value as "all" | IdeaStream)}
          aria-label="Filter ideas by stream"
        >
          <option value="all">All streams</option>
          {IDEA_STREAMS.map((item) => (
            <option key={item} value={item}>
              {IDEA_STREAM_LABELS[item]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-[160px] flex-col gap-1 text-sm text-dashboard-muted">
        Sort
        <select
          className="rounded-md border border-slate-600 bg-slate-800 px-3 py-2 text-dashboard-text"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as IdeaSort)}
          aria-label="Sort ideas"
        >
          <option value="score">Score</option>
          <option value="date">Date</option>
          <option value="title">Title</option>
        </select>
      </label>

      <div className="ml-auto">
        <Button onClick={onAddIdea}>Add Idea</Button>
      </div>
    </div>
  );
}
