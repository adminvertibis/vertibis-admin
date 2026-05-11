"use client";

import { useState } from "react";
import TopBar from "@/components/TopBar";
import { Settings, DollarSign, Zap, Shield, Bell, Globe, Save, ChevronRight } from "lucide-react";

const card = { backgroundColor: "#131929", border: "1px solid #1e2d45", borderRadius: 12 } as const;
const input = {
  width: "100%",
  padding: "9px 12px",
  backgroundColor: "#0a0e18",
  border: "1px solid #1e2d45",
  borderRadius: 8,
  color: "#e2e8f0",
  fontSize: 13,
  outline: "none",
} as const;

const tabs = [
  { id: "pricing", label: "Pricing", icon: <DollarSign size={15} /> },
  { id: "credits", label: "Credits", icon: <Zap size={15} /> },
  { id: "security", label: "Security", icon: <Shield size={15} /> },
  { id: "notifications", label: "Notifications", icon: <Bell size={15} /> },
  { id: "platform", label: "Platform", icon: <Globe size={15} /> },
  { id: "audit", label: "Audit Log", icon: <Settings size={15} /> },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("pricing");
  const [saved, setSaved] = useState(false);
  const [pricing, setPricing] = useState({ starter: "1499", professional: "2999", enterprise: "5999" });
  const [creditRates, setCreditRates] = useState({ balance_sheet: "15", itr: "20", gst: "12", audit: "25", cashflow: "8", pandl: "10" });
  const [notifications, setNotifications] = useState({ newCA: true, lowCredits: true, failedReports: true, weeklyDigest: false, monthlyReport: true });

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div>
      <TopBar title="Settings" subtitle="Platform configuration and admin preferences" />
      <div style={{ padding: 28, display: "grid", gridTemplateColumns: "220px 1fr", gap: 20 }}>
        {/* Sidebar */}
        <div style={{ ...card, padding: 8, height: "fit-content" }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                width: "100%",
                padding: "10px 14px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: activeTab === tab.id ? 600 : 400,
                color: activeTab === tab.id ? "#4e9cff" : "#94a3b8",
                backgroundColor: activeTab === tab.id ? "rgba(78,156,255,0.1)" : "transparent",
                textAlign: "left",
                marginBottom: 2,
                transition: "all 0.15s",
              }}
            >
              {tab.icon}
              {tab.label}
              {activeTab === tab.id && <ChevronRight size={13} style={{ marginLeft: "auto", opacity: 0.5 }} />}
            </button>
          ))}
        </div>

        {/* Content */}
        <div>
          {activeTab === "pricing" && (
            <div style={{ ...card, padding: "24px 28px" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>Subscription Pricing</h2>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>Set monthly subscription prices per plan. Changes apply to new billing cycles.</p>
              <div style={{ display: "grid", gap: 20 }}>
                {[
                  { key: "starter", label: "Starter Plan", desc: "Basic features, up to 50 clients", color: "#94a3b8" },
                  { key: "professional", label: "Professional Plan", desc: "Advanced features, up to 200 clients", color: "#4e9cff" },
                  { key: "enterprise", label: "Enterprise Plan", desc: "Unlimited clients, priority support", color: "#a855f7" },
                ].map(({ key, label, desc, color }) => (
                  <div key={key} style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 10, padding: "18px 20px", display: "flex", alignItems: "center", gap: 20 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, color, marginBottom: 4 }}>{label}</div>
                      <div style={{ fontSize: 12, color: "#475569" }}>{desc}</div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 16, color: "#475569" }}>₹</span>
                      <input
                        type="number"
                        value={pricing[key as keyof typeof pricing]}
                        onChange={(e) => setPricing((p) => ({ ...p, [key]: e.target.value }))}
                        style={{ ...input, width: 120, textAlign: "right", fontSize: 16, fontWeight: 700 }}
                      />
                      <span style={{ fontSize: 12, color: "#475569" }}>/mo</span>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={handleSave} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 24, padding: "10px 20px", backgroundColor: saved ? "#2ecc71" : "#4e9cff", border: "none", borderRadius: 8, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "background 0.3s" }}>
                <Save size={15} />
                {saved ? "Saved!" : "Save Pricing"}
              </button>
            </div>
          )}

          {activeTab === "credits" && (
            <div style={{ ...card, padding: "24px 28px" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>Credit Rates per Report Type</h2>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>Set how many credits are consumed per report generation.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                {[
                  { key: "balance_sheet", label: "Balance Sheet" },
                  { key: "itr", label: "ITR Filing" },
                  { key: "gst", label: "GST Return" },
                  { key: "audit", label: "Tax Audit" },
                  { key: "cashflow", label: "Cash Flow" },
                  { key: "pandl", label: "P&L Statement" },
                ].map(({ key, label }) => (
                  <div key={key}>
                    <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, display: "block", marginBottom: 6 }}>{label}</label>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <input
                        type="number"
                        value={creditRates[key as keyof typeof creditRates]}
                        onChange={(e) => setCreditRates((c) => ({ ...c, [key]: e.target.value }))}
                        style={{ ...input }}
                      />
                      <span style={{ fontSize: 12, color: "#475569", whiteSpace: "nowrap" }}>credits</span>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 24, padding: "14px 16px", backgroundColor: "rgba(78,156,255,0.07)", border: "1px solid rgba(78,156,255,0.2)", borderRadius: 8 }}>
                <div style={{ fontSize: 12, color: "#4e9cff", fontWeight: 600, marginBottom: 6 }}>Credit Pack Pricing</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, fontSize: 12, color: "#94a3b8" }}>
                  <span>100 credits = ₹500</span>
                  <span>500 credits = ₹2,250 (10% off)</span>
                  <span>1000 credits = ₹4,000 (20% off)</span>
                </div>
              </div>
              <button onClick={handleSave} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 24, padding: "10px 20px", backgroundColor: saved ? "#2ecc71" : "#4e9cff", border: "none", borderRadius: 8, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "background 0.3s" }}>
                <Save size={15} />
                {saved ? "Saved!" : "Save Credit Rates"}
              </button>
            </div>
          )}

          {activeTab === "security" && (
            <div style={{ ...card, padding: "24px 28px" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>Security Settings</h2>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>Manage authentication and access control.</p>
              {[
                { label: "Two-Factor Authentication", desc: "Require 2FA for all admin logins", enabled: true },
                { label: "IP Allowlist", desc: "Restrict admin access to specific IPs", enabled: false },
                { label: "Session Timeout", desc: "Auto-logout after 30 minutes of inactivity", enabled: true },
                { label: "Audit Logging", desc: "Log all admin actions to the audit trail", enabled: true },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0", borderBottom: "1px solid #1e2d45" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{s.label}</div>
                    <div style={{ fontSize: 12, color: "#475569", marginTop: 3 }}>{s.desc}</div>
                  </div>
                  <div
                    style={{
                      width: 44,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: s.enabled ? "#2ecc71" : "#1e2d45",
                      position: "relative",
                      cursor: "pointer",
                      transition: "background 0.2s",
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        backgroundColor: "#fff",
                        top: 3,
                        left: s.enabled ? 23 : 3,
                        transition: "left 0.2s",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "notifications" && (
            <div style={{ ...card, padding: "24px 28px" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>Notification Preferences</h2>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>Configure which events trigger admin notifications.</p>
              {[
                { key: "newCA", label: "New CA Registration", desc: "Alert when a new CA signs up" },
                { key: "lowCredits", label: "Low Credit Warning", desc: "Alert when a CA has < 50 credits" },
                { key: "failedReports", label: "Failed Reports", desc: "Alert on report generation failures" },
                { key: "weeklyDigest", label: "Weekly Digest", desc: "Weekly summary email every Monday" },
                { key: "monthlyReport", label: "Monthly Report", desc: "Revenue and usage summary monthly" },
              ].map((n) => (
                <div key={n.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid #1e2d45" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{n.label}</div>
                    <div style={{ fontSize: 12, color: "#475569", marginTop: 3 }}>{n.desc}</div>
                  </div>
                  <div
                    onClick={() => setNotifications((prev) => ({ ...prev, [n.key]: !prev[n.key as keyof typeof notifications] }))}
                    style={{
                      width: 44,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: notifications[n.key as keyof typeof notifications] ? "#2ecc71" : "#1e2d45",
                      position: "relative",
                      cursor: "pointer",
                      transition: "background 0.2s",
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        backgroundColor: "#fff",
                        top: 3,
                        left: notifications[n.key as keyof typeof notifications] ? 23 : 3,
                        transition: "left 0.2s",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "platform" && (
            <div style={{ ...card, padding: "24px 28px" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>Platform Configuration</h2>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>Global platform settings and API configuration.</p>
              <div style={{ display: "grid", gap: 20 }}>
                {[
                  { label: "Platform Name", val: "Vertibis" },
                  { label: "Support Email", val: "support@vertibis.in" },
                  { label: "API Base URL", val: "http://localhost:8000" },
                  { label: "Timezone", val: "Asia/Kolkata (IST)" },
                  { label: "Currency", val: "INR (₹)" },
                  { label: "Max Clients per CA (Starter)", val: "50" },
                ].map((f) => (
                  <div key={f.label}>
                    <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, display: "block", marginBottom: 6 }}>{f.label}</label>
                    <input defaultValue={f.val} style={input} />
                  </div>
                ))}
              </div>
              <button onClick={handleSave} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 24, padding: "10px 20px", backgroundColor: saved ? "#2ecc71" : "#4e9cff", border: "none", borderRadius: 8, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "background 0.3s" }}>
                <Save size={15} />
                {saved ? "Saved!" : "Save Settings"}
              </button>
            </div>
          )}

          {activeTab === "audit" && (
            <div style={{ ...card, padding: "24px 28px" }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>Audit Log</h2>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 24 }}>Audit records require a backend audit endpoint. No sample audit data is exposed in the frontend.</p>
              <div style={{ padding: 32, border: "1px dashed #1e2d45", borderRadius: 10, color: "#94a3b8", fontSize: 13 }}>
                Connect an authenticated audit API to display production admin activity here.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
