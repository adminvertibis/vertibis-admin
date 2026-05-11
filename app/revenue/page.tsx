"use client";

import { useState } from "react";
import TopBar from "@/components/TopBar";
import Badge from "@/components/Badge";
import { useCAs, useTransactions } from "@/lib/useAdminData";
import { DollarSign, Zap, TrendingUp, CreditCard, Search } from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const card = { backgroundColor: "#131929", border: "1px solid #1e2d45", borderRadius: 12 } as const;
const input = { backgroundColor: "#0a0e18", border: "1px solid #1e2d45", borderRadius: 8, color: "#e2e8f0", fontSize: 13, outline: "none", padding: "8px 12px" } as const;

const methodColors: Record<string, string> = { UPI: "#2ecc71", Card: "#4e9cff", NetBanking: "#a855f7" };

export default function RevenuePage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const transactionsQuery = useTransactions();
  const casQuery = useCAs();
  const transactions = transactionsQuery.data;
  const cas = casQuery.data;

  const completedTransactions = transactions.filter((t) => t.status === "completed");
  const totalRevenue = completedTransactions.reduce((a, t) => a + Number(t.amount ?? 0), 0);
  const creditRevenue = completedTransactions.filter((t) => t.type === "credit_purchase").reduce((a, t) => a + Number(t.amount ?? 0), 0);
  const subRevenue = completedTransactions.filter((t) => t.type === "subscription").reduce((a, t) => a + Number(t.amount ?? 0), 0);
  const totalCredits = completedTransactions.reduce((a, t) => a + Number(t.credits ?? 0), 0);
  const revenueChartData = Object.values(completedTransactions.reduce<Record<string, { month: string; credits: number; subscriptions: number; revenue: number }>>((acc, t) => {
    const month = t.date ? new Date(t.date).toLocaleString("en-IN", { month: "short" }) : "Unknown";
    const amount = Number(t.amount ?? 0);
    acc[month] ??= { month, credits: 0, subscriptions: 0, revenue: 0 };
    acc[month].revenue += amount;
    if (t.type === "subscription") acc[month].subscriptions += amount;
    else acc[month].credits += amount;
    return acc;
  }, {}));

  const filtered = transactions.filter((t) => {
    const matchSearch = (t.caName || "").toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || t.type === typeFilter;
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    return matchSearch && matchType && matchStatus;
  });

  return (
    <div>
      <TopBar title="Revenue" subtitle="Credits, subscriptions, and transaction history" />
      <div style={{ padding: 28 }}>
        {(transactionsQuery.status === "loading" || casQuery.status === "loading") && <div style={{ ...card, padding: 16, marginBottom: 16, color: "#94a3b8" }}>Loading revenue data...</div>}
        {(transactionsQuery.error || casQuery.error) && <div style={{ ...card, padding: 16, marginBottom: 16, color: "#fca5a5", backgroundColor: "rgba(239,68,68,0.08)" }}>{transactionsQuery.error || casQuery.error}</div>}
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Total Revenue", val: `₹${(totalRevenue / 1000).toFixed(1)}k`, sub: "All transactions", icon: <DollarSign size={18} />, color: "#2ecc71" },
            { label: "Credit Sales", val: `₹${(creditRevenue / 1000).toFixed(1)}k`, sub: `${totalCredits} credits sold`, icon: <Zap size={18} />, color: "#a855f7" },
            { label: "Subscriptions", val: `₹${(subRevenue / 1000).toFixed(1)}k`, sub: `${transactions.filter((t) => t.type === "subscription").length} active subs`, icon: <CreditCard size={18} />, color: "#4e9cff" },
            { label: "This Month", val: `₹${(totalRevenue / 1000).toFixed(1)}k`, sub: "From backend payments", icon: <TrendingUp size={18} />, color: "#f59e0b" },
          ].map((s) => (
            <div key={s.label} style={{ ...card, padding: "20px 24px", display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: `${s.color}18`, border: `1px solid ${s.color}30`, display: "flex", alignItems: "center", justifyContent: "center", color: s.color }}>
                {s.icon}
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0" }}>{s.val}</div>
                <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{s.label}</div>
                <div style={{ fontSize: 11, color: "#475569" }}>{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 24 }}>
          <div style={{ ...card, padding: "20px 24px" }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>Monthly Revenue Breakdown</h2>
            <p style={{ fontSize: 12, color: "#475569", marginBottom: 20 }}>Credits + Subscriptions over 7 months</p>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenueChartData}>
                <defs>
                  <linearGradient id="gR1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4e9cff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4e9cff" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gR2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2ecc71" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2ecc71" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
                <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 8, fontSize: 12 }} formatter={(v) => [`₹${Number(v).toLocaleString()}`, ""]} />
                <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                <Area type="monotone" dataKey="credits" name="Credits" stroke="#4e9cff" fill="url(#gR1)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="subscriptions" name="Subscriptions" stroke="#2ecc71" fill="url(#gR2)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Top CAs by revenue */}
          <div style={{ ...card, padding: "20px 24px" }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>Top CAs by Revenue</h2>
            <p style={{ fontSize: 12, color: "#475569", marginBottom: 20 }}>All time revenue generated</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {cas
                .filter((ca) => Number(ca.revenue ?? 0) > 0)
                .sort((a, b) => Number(b.revenue ?? 0) - Number(a.revenue ?? 0))
                .slice(0, 6)
                .map((ca, i) => (
                  <div key={ca.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 18, fontSize: 12, color: "#475569", fontWeight: 600 }}>{i + 1}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ca.name}</div>
                      <div style={{ height: 4, borderRadius: 2, backgroundColor: "#1e2d45", marginTop: 4, overflow: "hidden" }}>
                        <div style={{ height: "100%", borderRadius: 2, backgroundColor: "#2ecc71", width: `${Math.min(100, Number(ca.revenue ?? 0) / 200)}%` }} />
                      </div>
                    </div>
                    <span style={{ fontSize: 12, color: "#2ecc71", fontWeight: 700, flexShrink: 0 }}>₹{(Number(ca.revenue ?? 0) / 1000).toFixed(1)}k</span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Transaction log */}
        <div style={{ ...card, padding: "20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", flex: 1 }}>Transaction History</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 8, backgroundColor: "#0a0e18", border: "1px solid #1e2d45", borderRadius: 8, padding: "7px 12px" }}>
              <Search size={13} color="#475569" />
              <input
                placeholder="Search CA..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ background: "none", border: "none", outline: "none", color: "#e2e8f0", fontSize: 13, width: 160 }}
              />
            </div>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ ...input, width: 170 }}>
              <option value="all">All Types</option>
              <option value="credit_purchase">Credit Purchase</option>
              <option value="subscription">Subscription</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ ...input, width: 130 }}>
              <option value="all">All Status</option>
              <option value="completed">Completed</option>
              <option value="failed">Failed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #1e2d45" }}>
                {["Transaction ID", "CA Partner", "Type", "Amount", "Credits", "Method", "Date", "Status"].map((h) => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr
                  key={t.id}
                  style={{ borderBottom: "1px solid #1e2d45", transition: "background 0.1s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1a2236")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <td style={{ padding: "13px 14px" }}>
                    <code style={{ fontSize: 11, color: "#475569", backgroundColor: "#1e2d45", padding: "2px 7px", borderRadius: 4 }}>{t.id}</code>
                  </td>
                  <td style={{ padding: "13px 14px", fontSize: 13, color: "#4e9cff", fontWeight: 500 }}>{t.caName}</td>
                  <td style={{ padding: "13px 14px" }}>
                    <span style={{ fontSize: 12, color: t.type === "credit_purchase" ? "#a855f7" : "#4e9cff", fontWeight: 600 }}>
                      {t.type === "credit_purchase" ? "Credit Purchase" : "Subscription"}
                    </span>
                  </td>
                  <td style={{ padding: "13px 14px", fontSize: 13, fontWeight: 700, color: t.status === "failed" ? "#ef4444" : "#2ecc71" }}>
                    ₹{Number(t.amount ?? 0).toLocaleString()}
                  </td>
                  <td style={{ padding: "13px 14px", fontSize: 13, color: Number(t.credits ?? 0) > 0 ? "#a855f7" : "#475569", fontWeight: 600 }}>
                    {Number(t.credits ?? 0) > 0 ? Number(t.credits ?? 0) : "—"}
                  </td>
                  <td style={{ padding: "13px 14px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: methodColors[t.method || ""] ?? "#94a3b8" }}>{t.method}</span>
                  </td>
                  <td style={{ padding: "13px 14px", fontSize: 12, color: "#475569" }}>{t.date}</td>
                  <td style={{ padding: "13px 14px" }}>
                    <Badge status={(t.status || "pending") as "completed" | "failed" | "pending"} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
