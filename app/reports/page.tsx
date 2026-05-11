"use client";

import { useState } from "react";
import TopBar from "@/components/TopBar";
import Badge from "@/components/Badge";
import { useReports } from "@/lib/useAdminData";
import { Search, Download, FileText, CheckCircle, XCircle, Clock } from "lucide-react";

const card = { backgroundColor: "#131929", border: "1px solid #1e2d45", borderRadius: 12 } as const;
const input = { backgroundColor: "#0a0e18", border: "1px solid #1e2d45", borderRadius: 8, color: "#e2e8f0", fontSize: 13, outline: "none", padding: "8px 12px" } as const;

export default function ReportsPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const reportsQuery = useReports();
  const reports = reportsQuery.data;
  const reportTypes = Array.from(new Set(reports.map((r) => r.type).filter(Boolean)));

  const filtered = reports.filter((r) => {
    const matchSearch = (r.clientName || "").toLowerCase().includes(search.toLowerCase()) || (r.caName || "").toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || r.type === typeFilter;
    const matchStatus = statusFilter === "all" || r.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  const stats = {
    total: reports.length,
    completed: reports.filter((r) => r.status === "completed").length,
    failed: reports.filter((r) => r.status === "failed").length,
    pending: reports.filter((r) => r.status === "pending").length,
    totalCredits: reports.filter((r) => r.status === "completed").reduce((a, r) => a + Number(r.credits ?? 0), 0),
  };

  return (
    <div>
      <TopBar title="Reports" subtitle="All reports generated across the platform" />
      <div style={{ padding: 28 }}>
        {reportsQuery.status === "loading" && <div style={{ ...card, padding: 16, marginBottom: 16, color: "#94a3b8" }}>Loading reports...</div>}
        {reportsQuery.error && <div style={{ ...card, padding: 16, marginBottom: 16, color: "#fca5a5", backgroundColor: "rgba(239,68,68,0.08)" }}>{reportsQuery.error}</div>}
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14, marginBottom: 24 }}>
          {[
            { label: "Total Reports", val: stats.total, icon: <FileText size={16} />, color: "#4e9cff" },
            { label: "Completed", val: stats.completed, icon: <CheckCircle size={16} />, color: "#2ecc71" },
            { label: "Failed", val: stats.failed, icon: <XCircle size={16} />, color: "#ef4444" },
            { label: "Pending", val: stats.pending, icon: <Clock size={16} />, color: "#f59e0b" },
            { label: "Credits Used", val: stats.totalCredits, icon: <Download size={16} />, color: "#a855f7" },
          ].map((s) => (
            <div key={s.label} style={{ ...card, padding: "16px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>{s.label}</span>
                <span style={{ color: s.color }}>{s.icon}</span>
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, color: "#e2e8f0" }}>{s.val}</div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div style={{ ...card, padding: "14px 20px", display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, backgroundColor: "#0a0e18", border: "1px solid #1e2d45", borderRadius: 8, padding: "8px 12px" }}>
            <Search size={14} color="#475569" />
            <input
              placeholder="Search by client or CA name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ background: "none", border: "none", outline: "none", color: "#e2e8f0", fontSize: 13, width: "100%" }}
            />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ ...input, width: 180 }}>
            <option value="all">All Types</option>
            {reportTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ ...input, width: 140 }}>
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <span style={{ fontSize: 12, color: "#475569", whiteSpace: "nowrap" }}>{filtered.length} reports</span>
        </div>

        {/* Table */}
        <div style={card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #1e2d45" }}>
                {["Report ID", "Type", "Client", "CA Partner", "Generated", "Size", "Credits", "Format", "Status"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.id}
                  style={{ borderBottom: "1px solid #1e2d45", transition: "background 0.1s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1a2236")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <td style={{ padding: "13px 16px" }}>
                    <code style={{ fontSize: 11, color: "#475569", backgroundColor: "#1e2d45", padding: "2px 7px", borderRadius: 4 }}>{r.id}</code>
                  </td>
                  <td style={{ padding: "13px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                      <FileText size={13} color="#4e9cff" />
                      <span style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 500 }}>{r.type}</span>
                    </div>
                  </td>
                  <td style={{ padding: "13px 16px", fontSize: 13, color: "#94a3b8" }}>{r.clientName}</td>
                  <td style={{ padding: "13px 16px", fontSize: 12, color: "#4e9cff" }}>{r.caName}</td>
                  <td style={{ padding: "13px 16px", fontSize: 12, color: "#475569" }}>
                    {r.generatedAt ? new Date(r.generatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "N/A"}
                  </td>
                  <td style={{ padding: "13px 16px", fontSize: 12, color: "#475569" }}>{r.fileSize}</td>
                  <td style={{ padding: "13px 16px" }}>
                    {Number(r.credits ?? 0) > 0 ? (
                      <span style={{ fontSize: 12, color: "#a855f7", fontWeight: 700 }}>{Number(r.credits ?? 0)}</span>
                    ) : (
                      <span style={{ fontSize: 12, color: "#475569" }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: "13px 16px" }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: r.format === "PDF" ? "#f59e0b" : "#4e9cff", backgroundColor: r.format === "PDF" ? "rgba(245,158,11,0.1)" : "rgba(78,156,255,0.1)", padding: "2px 8px", borderRadius: 4 }}>
                      {r.format}
                    </span>
                  </td>
                  <td style={{ padding: "13px 16px" }}>
                    <Badge status={r.status as "completed" | "failed" | "pending"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>No reports found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
