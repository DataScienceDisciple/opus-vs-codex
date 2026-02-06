import Select from "../ui/Select";

export default function IdeaFilters({
  stream,
  onStreamChange,
  sourceType,
  onSourceTypeChange,
}: {
  stream: string;
  onStreamChange: (v: string) => void;
  sourceType: string;
  onSourceTypeChange: (v: string) => void;
}) {
  return (
    <div className="flex gap-3 items-end">
      <Select
        label="Stream"
        value={stream}
        onChange={(e) => onStreamChange(e.target.value)}
        options={[
          { value: "all", label: "All streams" },
          { value: "timely", label: "Timely" },
          { value: "evergreen", label: "Evergreen" },
        ]}
      />
      <Select
        label="Source"
        value={sourceType}
        onChange={(e) => onSourceTypeChange(e.target.value)}
        options={[
          { value: "all", label: "All sources" },
          { value: "x", label: "X" },
          { value: "youtube", label: "YouTube" },
          { value: "hn", label: "Hacker News" },
          { value: "manual", label: "Manual" },
        ]}
      />
    </div>
  );
}
