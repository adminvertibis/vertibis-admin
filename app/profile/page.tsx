"use client";

import { useEffect, useState } from "react";
import TopBar from "@/components/TopBar";
import { getStoredUser } from "@/lib/auth";
import { useStats } from "@/lib/useAdminData";
import { User, Mail, Phone, Shield, Key, Activity, Save, CheckCircle } from "lucide-react";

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

export default function ProfilePage() {
  const stats = useStats();
  const [saved, setSaved] = useState(false);
  const [pwError, setPwError] = useState("");
  const [profile, setProfile] = useState({
    name: "Admin",
    email: "",
    phone: "",
    role: "Super Admin",
    timezone: "Asia/Kolkata",
  });
  const [passwords, setPasswords] = useState({ current: "", newPw: "", confirm: "" });

  useEffect(() => {
    const user = getStoredUser();
    if (!user) return;
    setProfile((current) => ({
      ...current,
      name: user.name || user.email || current.name,
      email: user.email || current.email,
      role: user.role || current.role,
    }));
  }, []);

  function handleSaveProfile() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function handleSavePw() {
    setPasswords({ current: "", newPw: "", confirm: "" });
    setPwError("Admin password is managed by the backend ADMIN_PASSWORD environment variable. Rotate it in the backend deployment and redeploy.");
  }

  return (
    <div>
      <TopBar title="Profile" subtitle="Your admin account settings" />
      <div style={{ padding: 28 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Profile info */}
          <div>
            <div style={{ ...card, padding: "24px 28px", marginBottom: 20 }}>
              {/* Avatar */}
              <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 28 }}>
                <div style={{ width: 72, height: 72, borderRadius: 18, background: "linear-gradient(135deg, #4e9cff, #a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#fff" }}>
                  A
                </div>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0" }}>{profile.name}</div>
                  <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>{profile.role}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
                    <Shield size={12} color="#2ecc71" />
                    <span style={{ fontSize: 12, color: "#2ecc71", fontWeight: 600 }}>Verified Admin</span>
                  </div>
                </div>
              </div>

              <h3 style={{ fontSize: 14, fontWeight: 600, color: "#94a3b8", marginBottom: 16, textTransform: "uppercase", letterSpacing: "0.05em" }}>Account Details</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { label: "Display Name", key: "name", icon: <User size={14} /> },
                  { label: "Email Address", key: "email", icon: <Mail size={14} /> },
                  { label: "Phone", key: "phone", icon: <Phone size={14} /> },
                  { label: "Timezone", key: "timezone", icon: <Activity size={14} /> },
                ].map(({ label, key, icon }) => (
                  <div key={key}>
                    <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
                      <span style={{ color: "#475569" }}>{icon}</span>
                      {label}
                    </label>
                    <input
                      value={profile[key as keyof typeof profile]}
                      onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
                      style={input}
                    />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, display: "block", marginBottom: 6 }}>Role</label>
                  <input value="Super Admin" readOnly style={{ ...input, color: "#475569", cursor: "not-allowed" }} />
                </div>
              </div>
              <button
                onClick={handleSaveProfile}
                style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 20, padding: "10px 20px", backgroundColor: saved ? "#2ecc71" : "#4e9cff", border: "none", borderRadius: 8, color: "#fff", fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "background 0.3s" }}
              >
                {saved ? <CheckCircle size={15} /> : <Save size={15} />}
                {saved ? "Saved!" : "Save Profile"}
              </button>
            </div>

            {/* Change password */}
            <div style={{ ...card, padding: "24px 28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <Key size={16} color="#4e9cff" />
                <h3 style={{ fontSize: 15, fontWeight: 700, color: "#e2e8f0" }}>Change Password</h3>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {[
                  { label: "Current Password", key: "current" },
                  { label: "New Password", key: "newPw" },
                  { label: "Confirm New Password", key: "confirm" },
                ].map(({ label, key }) => (
                  <div key={key}>
                    <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, display: "block", marginBottom: 6 }}>{label}</label>
                    <input
                      type="password"
                      value={passwords[key as keyof typeof passwords]}
                      onChange={(e) => setPasswords((p) => ({ ...p, [key]: e.target.value }))}
                      style={input}
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={handleSavePw}
                style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 20, padding: "10px 20px", backgroundColor: "#1e2d45", border: "none", borderRadius: 8, color: "#94a3b8", fontWeight: 600, fontSize: 14, cursor: "pointer", transition: "all 0.3s" }}
              >
                <Key size={15} />
                Backend Managed
              </button>
              {pwError && (
                <p style={{ color: "#fca5a5", fontSize: 12, marginTop: 12 }}>
                  {pwError}
                </p>
              )}
            </div>
          </div>

          {/* Stats + Activity */}
          <div>
            {/* Admin stats */}
            <div style={{ ...card, padding: "24px 28px", marginBottom: 20 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#e2e8f0", marginBottom: 20 }}>Platform Stats Under Management</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                {[
                  { label: "CAs Managed", val: Number(stats.data.totalCAs ?? 0), color: "#4e9cff" },
                  { label: "Total Clients", val: Number(stats.data.totalClients ?? 0).toLocaleString(), color: "#2ecc71" },
                  { label: "Reports Generated", val: Number(stats.data.totalReports ?? 0).toLocaleString(), color: "#a855f7" },
                  { label: "Total Revenue", val: `₹${(Number(stats.data.totalRevenue ?? 0) / 1000).toFixed(0)}k`, color: "#f59e0b" },
                ].map((s) => (
                  <div key={s.label} style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 10, padding: "16px 18px" }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.val}</div>
                    <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity log */}
            <div style={{ ...card, padding: "24px 28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
                <Activity size={16} color="#4e9cff" />
                <h3 style={{ fontSize: 15, fontWeight: 700, color: "#e2e8f0" }}>Recent Activity</h3>
              </div>
              <div style={{ padding: 24, border: "1px dashed #1e2d45", borderRadius: 10, color: "#94a3b8", fontSize: 13 }}>
                Activity history is not stored in frontend constants. Connect a backend audit endpoint to show account activity here.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

