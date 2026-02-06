const colorMap = {
  green: "bg-success/15 text-success",
  yellow: "bg-warning/15 text-warning",
  gray: "bg-text-muted/15 text-text-muted",
  blue: "bg-primary/15 text-primary",
  orange: "bg-orange-500/15 text-orange-400",
  red: "bg-danger/15 text-danger",
} as const;

export default function Badge({
  children,
  color = "gray",
}: {
  children: React.ReactNode;
  color?: keyof typeof colorMap;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${colorMap[color]}`}
    >
      {children}
    </span>
  );
}
