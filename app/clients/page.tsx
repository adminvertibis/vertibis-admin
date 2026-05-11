"use client";

import { useState } from "react";
import TopBar from "@/components/TopBar";
import Badge from "@/components/Badge";
import { useCAs, useClients } from "@/lib/useAdminData";
import { Search, Users, FileText, TrendingUp } from "lucide-react";

const card = { backgroundColor: "#131929", border: "1px solid #1e2d45", borderRadius: 12 } as const;
const input = {
  backgroundColor: "#0a0e18",
  border: "1px solid #1e2d45",
  borderRadius: 8,
  color: "#e2e8f0",
  fontSize: 13,
  outline: "none",
  padding: "8px 12px",
} as const;

export default function ClientsPage() {
  const [search, setSearch] = useState("");
  const [caFilter, setCAFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const clientsQuery = useClients();
  const casQuery = useCAs();
  const clients = clientsQuery.data;
  const cas = casQuery.data;

  const filtered = clients.filter((c) => {
    const matchSearch =
      (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.pan || "").toLowerCase().includes(search.toLowerCase()) ||
      (c.email || "").toLowerCase().includes(search.toLowerCase());
    const matchCA = caFilter === "all" || c.caId === caFilter;
    const matchStatus = statusFilter === "all" || c.status === statusFilter;
    return matchSearch && matchCA && matchStatus;
  });

  return (
    <div>
      <TopBar title="Clients" subtitle="All clients across all CA partners" />
      <div style={{ padding: 28 }}>
        {(clientsQuery.status === "loading" || casQuery.status === "loading") && <div style={{ ...card, padding: 16, marginBottom: 16, color: "#94a3b8" }}>Loading clients...</div>}
        {(clientsQuery.error || casQuery.error) && <div style={{ ...card, padding: 16, marginBottom: 16, color: "#fca5a5", backgroundColor: "rgba(239,68,68,0.08)" }}>{clientsQuery.error || casQuery.error}</div>}
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Total Clients", value: clients.length, sub: "Across all CAs", icon: <Users size={18} />, color: "#4e9cff" },
            { label: "Active Clients", value: clients.filter((c) => c.status === "active").length, sub: "Currently filing", icon: <TrendingUp size={18} />, color: "#2ecc71" },
            { label: "Total Reports", value: clients.reduce((a, c) => a + Number(c.reports ?? 0), 0), sub: "All time filings", icon: <FileText size={18} />, color: "#a855f7" },
          ].map((s) => (
            <div key={s.label} style={{ ...card, padding: "20px 24px", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: `${s.color}18`, border: `1px solid ${s.color}30`, display: "flex", alignItems: "center", justifyContent: "center", color: s.color }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: 26, fontWeight: 700, color: "#e2e8f0" }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{s.label}</div>
                <div style={{ fontSize: 11, color: "#475569" }}>{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div style={{ ...card, padding: "14px 20px", display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, backgroundColor: "#0a0e18", border: "1px solid #1e2d45", borderRadius: 8, padding: "8px 12px" }}>
            <Search size={14} color="#475569" />
            <input
              placeholder="Search by name, PAN, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ background: "none", border: "none", outline: "none", color: "#e2e8f0", fontSize: 13, width: "100%" }}
            />
          </div>
          <select value={caFilter} onChange={(e) => setCAFilter(e.target.value)} style={{ ...input, width: 200 }}>
            <option value="all">All CAs</option>
            {cas.map((ca) => (
              <option key={ca.id} value={ca.id}>{ca.name}</option>
            ))}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ ...input, width: 140 }}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <span style={{ fontSize: 12, color: "#475569", whiteSpace: "nowrap" }}>
            {filtered.length} of {clients.length} clients
          </span>
        </div>

        {/* Table */}
        <div style={card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #1e2d45" }}>
                {["Client", "PAN", "CA Partner", "Filing Type", "Reports", "Last Report", "Status"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((client) => (
                <tr
                  key={client.id}
                  style={{ borderBottom: "1px solid #1e2d45", transition: "background 0.1s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1a2236")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: "#1e2d45", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#2ecc71" }}>
                        {(client.name || "?").charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0" }}>{client.name}</div>
                        <div style={{ fontSize: 11, color: "#475569" }}>{client.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <code style={{ fontSize: 12, color: "#94a3b8", backgroundColor: "#1e2d45", padding: "2px 7px", borderRadius: 4 }}>{client.pan}</code>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ fontSize: 12, color: "#4e9cff", fontWeight: 500 }}>{client.caName}</div>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{ fontSize: 12, color: "#a855f7", fontWeight: 600 }}>{client.filingType}</span>
                  </td>
                  <td style={{ padding: "14px 16px", fontSize: 13, fontWeight: 700, color: "#e2e8f0" }}>{client.reports}</td>
                  <td style={{ padding: "14px 16px", fontSize: 12, color: "#94a3b8" }}>{client.lastReport}</td>
                  <td style={{ padding: "14px 16px" }}>
                    <Badge status={client.status as "active" | "inactive"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>No clients found.</div>
          )}
        </div>

        {/* CA breakdown */}
        <div style={{ ...card, padding: "20px 24px", marginTop: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 16 }}>Clients by CA Partner</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
            {cas.filter((ca) => Number(ca.clients ?? 0) > 0).map((ca) => (
              <div
                key={ca.id}
                style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 8, padding: "12px 16px", cursor: "pointer", transition: "border-color 0.15s" }}
                onClick={() => setCAFilter(ca.id)}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#4e9cff")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#1e2d45")}
              >
                <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", marginBottom: 6 }}>{ca.name}</div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "#475569" }}>{Number(ca.clients ?? 0)} clients</span>
                  <span style={{ color: "#4e9cff" }}>{Number(ca.reports ?? 0)} reports</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
