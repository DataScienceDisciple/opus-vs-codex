interface BadgeProps {
  children: React.ReactNode;
  color?: "sky" | "green" | "yellow" | "orange" | "red" | "slate" | "blue";
  className?: string;
}

const colorClasses: Record<string, string> = {
  sky: "bg-sky-500/20 text-sky-400",
  green: "bg-green-500/20 text-green-400",
  yellow: "bg-yellow-500/20 text-yellow-400",
  orange: "bg-orange-500/20 text-orange-400",
  red: "bg-red-500/20 text-red-400",
  slate: "bg-slate-600/50 text-slate-400",
  blue: "bg-blue-500/20 text-blue-400",
};

export default function Badge({
  children,
  color = "slate",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colorClasses[color]} ${className}`}
    >
      {children}
    </span>
  );
}
