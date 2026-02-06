import type { BoardIdeaStatus, IdeaStream } from "../../lib/types";
import { BOARD_STATUSES, IDEA_STATUS_LABELS } from "../../lib/constants";
import { Button } from "../ui/Button";

export type IdeaSort = "score_desc" | "score_asc" | "date_desc" | "date_asc" | "title_asc";

interface IdeaFiltersProps {
  streamFilter: "all" | IdeaStream;
  statusFilter: "all" | BoardIdeaStatus;
  sort: IdeaSort;
  onStreamChange: (stream: "all" | IdeaStream) => void;
  onStatusChange: (status: "all" | BoardIdeaStatus) => void;
  onSortChange: (sort: IdeaSort) => void;
  onAddIdea: () => void;
}

export function IdeaFilters({
  streamFilter,
  statusFilter,
  sort,
  onStreamChange,
  onStatusChange,
  onSortChange,
  onAddIdea,
}: IdeaFiltersProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end gap-3">
      <label className="flex min-w-[160px] flex-col gap-1 text-sm text-slate-300">
        Stream
        <select
          aria-label="Filter ideas by stream"
          className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
          value={streamFilter}
          onChange={(event) => onStreamChange(event.target.value as "all" | IdeaStream)}
        >
          <option value="all">All streams</option>
          <option value="timely">Timely</option>
          <option value="evergreen">Evergreen</option>
        </select>
      </label>

      <label className="flex min-w-[160px] flex-col gap-1 text-sm text-slate-300">
        Status
        <select
          aria-label="Filter ideas by status"
          className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
          value={statusFilter}
          onChange={(event) => onStatusChange(event.target.value as "all" | BoardIdeaStatus)}
        >
          <option value="all">All board columns</option>
          {BOARD_STATUSES.map((status) => (
            <option key={status} value={status}>
              {IDEA_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>

      <label className="flex min-w-[160px] flex-col gap-1 text-sm text-slate-300">
        Sort
        <select
          aria-label="Sort ideas"
          className="h-10 rounded-md border border-slate-700 bg-slate-800 px-3"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as IdeaSort)}
        >
          <option value="score_desc">Score (high to low)</option>
          <option value="score_asc">Score (low to high)</option>
          <option value="date_desc">Date (newest first)</option>
          <option value="date_asc">Date (oldest first)</option>
          <option value="title_asc">Title (A-Z)</option>
        </select>
      </label>

      <div className="ml-auto">
        <Button onClick={onAddIdea}>Add Idea</Button>
      </div>
    </div>
  );
}
