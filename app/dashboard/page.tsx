"use client";

import TopBar from "@/components/TopBar";
import StatCard from "@/components/StatCard";
import Badge from "@/components/Badge";
import { useCAs, useReports, useStats, useTransactions } from "@/lib/useAdminData";
import { Users, UserCheck, FileText, DollarSign, AlertCircle, Zap } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const card = {
  backgroundColor: "#131929",
  border: "1px solid #1e2d45",
  borderRadius: 12,
  padding: "20px 24px",
} as const;

function monthLabel(value?: string) {
  if (!value) return "Unknown";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value).slice(0, 7) : date.toLocaleString("en-IN", { month: "short" });
}

function DashboardMessage({ message }: { message: string }) {
  return (
    <div style={{ ...card, color: "#fca5a5", backgroundColor: "rgba(239,68,68,0.08)" }}>
      {message}
    </div>
  );
}

export default function DashboardPage() {
  const stats = useStats();
  const cas = useCAs();
  const reports = useReports();
  const payments = useTransactions();
  const loading = [stats.status, cas.status, reports.status, payments.status].includes("loading");
  const error = stats.error || cas.error || reports.error || payments.error;

  const completedPayments = payments.data.filter((p) => p.status === "completed");
  const totalRevenue =
    Number(stats.data.totalRevenue) || completedPayments.reduce((sum, payment) => sum + Number(payment.amount ?? 0), 0);
  const revenueThisMonth = Number(stats.data.revenueThisMonth) || totalRevenue;
  const totalReports = Number(stats.data.totalReports) || reports.data.length;
  const reportsThisMonth = Number(stats.data.reportsThisMonth) || reports.data.length;
  const totalCAs = Number(stats.data.totalCAs) || cas.data.length;
  const activeCAs = Number(stats.data.activeCAs) || cas.data.filter((ca) => ca.status === "active").length;
  const pendingApprovals = Number(stats.data.pendingApprovals) || cas.data.filter((ca) => ca.status === "pending").length;
  const totalClients = Number(stats.data.totalClients) || cas.data.reduce((sum, ca) => sum + Number(ca.clients ?? 0), 0);
  const activeClients = Number(stats.data.activeClients) || totalClients;
  const creditsUsed = Number(stats.data.creditsUsed) || reports.data.reduce((sum, report) => sum + Number(report.credits ?? 0), 0);
  const creditsAvailable =
    Number(stats.data.creditsAvailable) || cas.data.reduce((sum, ca) => sum + Number(ca.credits ?? 0), 0);

  const revenueByMonth = completedPayments.reduce<Record<string, { month: string; credits: number; subscriptions: number }>>(
    (acc, payment) => {
      const month = monthLabel(payment.date);
      acc[month] ??= { month, credits: 0, subscriptions: 0 };
      if (payment.type === "subscription") acc[month].subscriptions += Number(payment.amount ?? 0);
      else acc[month].credits += Number(payment.amount ?? 0);
      return acc;
    },
    {},
  );

  const reportVolume = reports.data.reduce<Record<string, { month: string; reports: number; failed: number }>>((acc, report) => {
    const month = monthLabel(report.generatedAt);
    acc[month] ??= { month, reports: 0, failed: 0 };
    acc[month].reports += 1;
    if (report.status === "failed") acc[month].failed += 1;
    return acc;
  }, {});

  const topCAs = [...cas.data]
    .sort((a, b) => Number(b.reports ?? 0) - Number(a.reports ?? 0))
    .slice(0, 5);

  return (
    <div>
      <TopBar title="Dashboard" subtitle="Vertibis platform overview" />
      <div style={{ padding: "28px" }}>
        {loading && <div style={{ ...card, marginBottom: 20, color: "#94a3b8" }}>Loading dashboard data...</div>}
        {error && <DashboardMessage message={error} />}

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
          <StatCard label="Total CAs" value={totalCAs} sub={`${activeCAs} active · ${pendingApprovals} pending`} icon={<UserCheck size={20} />} trend={{ value: 0, positive: true }} accent="#4e9cff" />
          <StatCard label="Total Clients" value={totalClients.toLocaleString()} sub={`${activeClients.toLocaleString()} active`} icon={<Users size={20} />} trend={{ value: 0, positive: true }} accent="#2ecc71" />
          <StatCard label="Reports This Month" value={reportsThisMonth} sub={`${totalReports.toLocaleString()} total all-time`} icon={<FileText size={20} />} trend={{ value: 0, positive: true }} accent="#a855f7" />
          <StatCard label="Revenue This Month" value={`₹${(revenueThisMonth / 1000).toFixed(1)}k`} sub={`₹${(totalRevenue / 1000).toFixed(0)}k total earned`} icon={<DollarSign size={20} />} trend={{ value: 0, positive: true }} accent="#f59e0b" />
        </div>

        {pendingApprovals > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", borderRadius: 10, backgroundColor: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.25)", marginBottom: 24, color: "#f59e0b", fontSize: 13 }}>
            <AlertCircle size={15} />
            <span><strong>{pendingApprovals} CA registrations</strong> awaiting approval.</span>
            <a href="/ca-management" style={{ marginLeft: "auto", fontSize: 12, color: "#4e9cff", textDecoration: "underline" }}>Review now →</a>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 20 }}>
          <div style={card}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 20 }}>Revenue Trend</h2>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={Object.values(revenueByMonth)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
                <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Number(v) / 1000}k`} />
                <Tooltip contentStyle={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 8, fontSize: 12 }} formatter={(v) => [`₹${Number(v).toLocaleString()}`, ""]} />
                <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                <Area type="monotone" dataKey="credits" name="Credits" stroke="#4e9cff" fill="#4e9cff22" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="subscriptions" name="Subscriptions" stroke="#2ecc71" fill="#2ecc7122" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={card}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 20 }}>Report Volume</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={Object.values(reportVolume)} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e2d45" />
                <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="reports" name="Reports" fill="#4e9cff" radius={[4, 4, 0, 0]} />
                <Bar dataKey="failed" name="Failed" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div style={card}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 16 }}>Top CAs by Reports</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {topCAs.map((ca, i) => (
                <div key={ca.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ width: 18, fontSize: 12, color: "#475569", fontWeight: 600 }}>{i + 1}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, color: "#e2e8f0", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ca.name}</div>
                    <div style={{ height: 4, borderRadius: 2, backgroundColor: "#1e2d45", marginTop: 5, overflow: "hidden" }}>
                      <div style={{ height: "100%", borderRadius: 2, backgroundColor: "#4e9cff", width: `${Math.min(100, Number(ca.reports ?? 0))}%` }} />
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 600 }}>{Number(ca.reports ?? 0)}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={card}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 16 }}>Recent Reports</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {reports.data.slice(0, 5).map((report) => (
                <div key={report.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, color: "#e2e8f0", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{report.clientName || "Client"}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>{report.type || "Report"}</div>
                  </div>
                  <Badge status={(report.status || "pending") as "completed" | "failed" | "pending"} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ ...card, marginTop: 20, display: "flex", alignItems: "center", gap: 24 }}>
          <Zap size={18} color="#a855f7" />
          <div>
            <div style={{ fontSize: 12, color: "#475569" }}>Credits Used</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#e2e8f0" }}>{creditsUsed.toLocaleString()}</div>
          </div>
          <div>
            <div style={{ fontSize: 12, color: "#475569" }}>Credits Available</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#2ecc71" }}>{creditsAvailable.toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
