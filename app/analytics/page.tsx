"use client";

import TopBar from "@/components/TopBar";
import { useCAs, useReports, useScoreDistribution, useTransactions } from "@/lib/useAdminData";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const card = { backgroundColor: "#131929", border: "1px solid #1e2d45", borderRadius: 12, padding: "20px 24px" } as const;
const COLORS = ["#4e9cff", "#2ecc71", "#a855f7", "#f59e0b", "#ef4444"];

function monthLabel(value?: string) {
  if (!value) return "Unknown";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value).slice(0, 7) : date.toLocaleString("en-IN", { month: "short" });
}

export default function AnalyticsPage() {
  const payments = useTransactions();
  const reports = useReports();
  const cas = useCAs();
  const scores = useScoreDistribution();
  const loading = [payments.status, reports.status, cas.status, scores.status].includes("loading");
  const error = payments.error || reports.error || cas.error || scores.error;

  const revenueTrend = Object.values(payments.data.reduce<Record<string, { month: string; revenue: number; credits: number }>>((acc, payment) => {
    const month = monthLabel(payment.date);
    acc[month] ??= { month, revenue: 0, credits: 0 };
    acc[month].revenue += Number(payment.amount ?? 0);
    acc[month].credits += Number(payment.credits ?? 0);
    return acc;
  }, {}));

  const reportTrend = Object.values(reports.data.reduce<Record<string, { month: string; completed: number; failed: number; pending: number }>>((acc, report) => {
    const month = monthLabel(report.generatedAt);
    acc[month] ??= { month, completed: 0, failed: 0, pending: 0 };
    const key = report.status === "failed" ? "failed" : report.status === "pending" ? "pending" : "completed";
    acc[month][key] += 1;
    return acc;
  }, {}));

  const reportTypes = Object.values(reports.data.reduce<Record<string, { name: string; value: number }>>((acc, report) => {
    const name = report.type || "Unknown";
    acc[name] ??= { name, value: 0 };
    acc[name].value += 1;
    return acc;
  }, {}));

  const totalRevenue = revenueTrend.reduce((sum, row) => sum + row.revenue, 0);
  const totalReports = reports.data.length;
  const completedReports = reports.data.filter((report) => report.status === "completed").length;
  const successRate = totalReports ? ((completedReports / totalReports) * 100).toFixed(1) : "0.0";
  const activeCAs = cas.data.filter((ca) => ca.status === "active").length;

  return (
    <div>
      <TopBar title="Analytics" subtitle="Platform-wide trends and performance insights" />
      <div style={{ padding: 28 }}>
        {loading && <div style={{ ...card, marginBottom: 16, color: "#94a3b8" }}>Loading analytics...</div>}
        {error && <div style={{ ...card, marginBottom: 16, color: "#fca5a5", backgroundColor: "rgba(239,68,68,0.08)" }}>{error}</div>}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Total Revenue", val: `₹${(totalRevenue / 1000).toFixed(1)}k`, color: "#2ecc71", sub: "Backend payments" },
            { label: "Report Success Rate", val: `${successRate}%`, color: "#4e9cff", sub: `${completedReports}/${totalReports} completed` },
            { label: "Active CAs", val: activeCAs, color: "#a855f7", sub: `${cas.data.length} total partners` },
            { label: "Credits Sold", val: revenueTrend.reduce((sum, row) => sum + row.credits, 0), color: "#f59e0b", sub: "Payment credits" },
          ].map((k) => (
            <div key={k.label} style={card}>
              <div style={{ fontSize: 11, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600, marginBottom: 8 }}>{k.label}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: k.color }}>{k.val}</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          <div style={card}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 20 }}>Revenue Trend</h2>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
                <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Number(v) / 1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="#2ecc71" fill="#2ecc7122" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={card}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 20 }}>Report Status Trend</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={reportTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
                <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 8, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="completed" stackId="a" fill="#2ecc71" />
                <Bar dataKey="pending" stackId="a" fill="#f59e0b" />
                <Bar dataKey="failed" stackId="a" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={card}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 20 }}>Report Types</h2>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={reportTypes} dataKey="value" nameKey="name" outerRadius={92} label>
                  {reportTypes.map((entry, index) => <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div style={card}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 20 }}>Score Distribution</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={scores.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
                <XAxis dataKey="range" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="#4e9cff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
