interface IdeaFiltersProps {
  stream: string;
  onStreamChange: (stream: string) => void;
  sourceType: string;
  onSourceTypeChange: (sourceType: string) => void;
  sortBy: string;
  onSortByChange: (sortBy: string) => void;
}

export default function IdeaFilters({
  stream,
  onStreamChange,
  sourceType,
  onSourceTypeChange,
  sortBy,
  onSortByChange,
}: IdeaFiltersProps) {
  const selectClass =
    "bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/50 cursor-pointer";

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <select
        value={stream}
        onChange={(e) => onStreamChange(e.target.value)}
        className={selectClass}
        aria-label="Filter by stream"
      >
        <option value="all">All Streams</option>
        <option value="timely">Timely</option>
        <option value="evergreen">Evergreen</option>
      </select>

      <select
        value={sourceType}
        onChange={(e) => onSourceTypeChange(e.target.value)}
        className={selectClass}
        aria-label="Filter by source"
      >
        <option value="all">All Sources</option>
        <option value="x">X</option>
        <option value="youtube">YouTube</option>
        <option value="hn">Hacker News</option>
        <option value="manual">Manual</option>
      </select>

      <select
        value={sortBy}
        onChange={(e) => onSortByChange(e.target.value)}
        className={selectClass}
        aria-label="Sort by"
      >
        <option value="score">Sort by Score</option>
        <option value="date">Sort by Date</option>
        <option value="title">Sort by Title</option>
      </select>
    </div>
  );
}
