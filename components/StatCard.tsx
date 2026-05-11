import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: ReactNode;
  trend?: { value: number; positive: boolean };
  accent?: string;
}

export default function StatCard({ label, value, sub, icon, trend, accent = "#4e9cff" }: StatCardProps) {
  return (
    <div
      style={{
        backgroundColor: "#131929",
        border: "1px solid #1e2d45",
        borderRadius: 12,
        padding: "20px 24px",
        transition: "border-color 0.2s",
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#2a3f5f")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#1e2d45")}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 12, color: "#475569", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
            {label}
          </p>
          <p style={{ fontSize: 28, fontWeight: 700, color: "#e2e8f0", lineHeight: 1 }}>{value}</p>
          {sub && (
            <p style={{ fontSize: 12, color: "#475569", marginTop: 6 }}>{sub}</p>
          )}
          {trend && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8 }}>
              <span style={{ fontSize: 12, color: trend.positive ? "#2ecc71" : "#ef4444", fontWeight: 600 }}>
                {trend.positive ? "▲" : "▼"} {Math.abs(trend.value)}%
              </span>
              <span style={{ fontSize: 11, color: "#475569" }}>vs last month</span>
            </div>
          )}
        </div>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            backgroundColor: `${accent}18`,
            border: `1px solid ${accent}30`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: accent,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
