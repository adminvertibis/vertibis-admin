interface BadgeProps {
  status: "active" | "suspended" | "pending" | "completed" | "failed" | "inactive";
  label?: string;
}

const config: Record<string, { bg: string; color: string; dot: string }> = {
  active: { bg: "rgba(46,204,113,0.12)", color: "#2ecc71", dot: "#2ecc71" },
  completed: { bg: "rgba(46,204,113,0.12)", color: "#2ecc71", dot: "#2ecc71" },
  pending: { bg: "rgba(245,158,11,0.12)", color: "#f59e0b", dot: "#f59e0b" },
  suspended: { bg: "rgba(239,68,68,0.12)", color: "#ef4444", dot: "#ef4444" },
  failed: { bg: "rgba(239,68,68,0.12)", color: "#ef4444", dot: "#ef4444" },
  inactive: { bg: "rgba(71,85,105,0.2)", color: "#64748b", dot: "#64748b" },
};

export default function Badge({ status, label }: BadgeProps) {
  const c = config[status] ?? config.inactive;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 9px",
        borderRadius: 20,
        backgroundColor: c.bg,
        color: c.color,
        fontSize: 11,
        fontWeight: 600,
        textTransform: "capitalize",
      }}
    >
      <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: c.dot, flexShrink: 0 }} />
      {label ?? status}
    </span>
  );
}
