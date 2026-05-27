"use client";

import { useEffect, useState } from "react";
import TopBar from "@/components/TopBar";
import Badge from "@/components/Badge";
import { api, CA } from "@/lib/api";
import { useCAs } from "@/lib/useAdminData";
import {
  Search,
  Plus,
  Edit2,
  UserCheck,
  X,
  ChevronDown,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  FileText,
  Users,
} from "lucide-react";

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

const planColors: Record<string, string> = {
  starter: "#94a3b8",
  growth: "#2ecc71",
  scale: "#4e9cff",
  firm: "#4e9cff",
  network: "#f59e0b",
  "founding-lite": "#38bdf8",
  "founding-pro": "#a855f7",
  "founding-elite": "#fbbf24",
  enterprise: "#a855f7",
};

const planOptions = [
  { value: "starter", label: "Starter" },
  { value: "growth", label: "Growth" },
  { value: "scale", label: "Scale" },
  { value: "firm", label: "Firm" },
  { value: "network", label: "Network" },
  { value: "founding-lite", label: "Founding Lite" },
  { value: "founding-pro", label: "Founding Pro" },
  { value: "founding-elite", label: "Founding Elite" },
];

interface CAFormData {
  name: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  plan: string;
  credits: number;
}

const defaultForm: CAFormData = { name: "", email: "", phone: "", city: "", state: "", plan: "starter", credits: 0 };

export default function CAManagementPage() {
  const caQuery = useCAs();
  const [cas, setCAs] = useState<CA[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [planFilter, setPlanFilter] = useState("all");
  const [modal, setModal] = useState<"add" | "edit" | null>(null);
  const [editTarget, setEditTarget] = useState<CA | null>(null);
  const [form, setForm] = useState<CAFormData>(defaultForm);
  const [detailCA, setDetailCA] = useState<CA | null>(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    setCAs(caQuery.data);
  }, [caQuery.data]);

  const filtered = cas.filter((ca) => {
    const matchSearch = (ca.name || "").toLowerCase().includes(search.toLowerCase()) || (ca.email || "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || ca.status === statusFilter;
    const matchPlan = planFilter === "all" || ca.plan === planFilter;
    return matchSearch && matchStatus && matchPlan;
  });

  function openAdd() {
    setForm(defaultForm);
    setEditTarget(null);
    setModal("add");
  }

  function openEdit(ca: CA) {
    setForm({ name: ca.name, email: ca.email, phone: ca.phone || "", city: ca.city || "", state: ca.state || "", plan: ca.plan || "starter", credits: Number(ca.credits ?? 0) });
    setEditTarget(ca);
    setModal("edit");
  }

  async function handleSave() {
    setSaving(true);
    setActionError(null);
    try {
      if (modal === "add") {
        const newCA = await api.createCA({ ...form, plan: form.plan as CA["plan"] });
      setCAs((prev) => [newCA, ...prev]);
      } else if (editTarget) {
        const updated = await api.updateCA(editTarget.id, { ...form, plan: form.plan as CA["plan"] });
        setCAs((prev) => prev.map((ca) => ca.id === editTarget.id ? { ...ca, ...updated } : ca));
      }
      setModal(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to save CA.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(id: string) {
    const target = cas.find((ca) => ca.id === id);
    if (!target) return;

    const nextStatus = target.status === "active" ? "suspended" : "active";
    setSaving(true);
    setActionError(null);
    try {
      const updated = await api.updateCA(id, { status: nextStatus });
      setCAs((prev) => prev.map((ca) => ca.id === id ? { ...ca, ...updated } : ca));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to update partner status.");
    } finally {
      setSaving(false);
    }
  }

  const summary = {
    total: cas.length,
    active: cas.filter((c) => c.status === "active").length,
    pending: cas.filter((c) => c.status === "pending").length,
    suspended: cas.filter((c) => c.status === "suspended").length,
  };

  return (
    <div>
      <TopBar title="CA Management" subtitle="Manage chartered accountant partners" />
      <div style={{ padding: 28 }}>
        {caQuery.status === "loading" && <div style={{ ...card, padding: 16, marginBottom: 16, color: "#94a3b8" }}>Loading CA partners...</div>}
        {(caQuery.error || actionError) && <div style={{ ...card, padding: 16, marginBottom: 16, color: "#fca5a5", backgroundColor: "rgba(239,68,68,0.08)" }}>{caQuery.error || actionError}</div>}
        {/* Summary */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Total CAs", val: summary.total, color: "#4e9cff" },
            { label: "Active", val: summary.active, color: "#2ecc71" },
            { label: "Pending Approval", val: summary.pending, color: "#f59e0b" },
            { label: "Suspended", val: summary.suspended, color: "#ef4444" },
          ].map((s) => (
            <div key={s.label} style={{ ...card, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 8, height: 32, borderRadius: 4, backgroundColor: s.color }} />
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0" }}>{s.val}</div>
                <div style={{ fontSize: 12, color: "#475569" }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div style={{ ...card, padding: "14px 20px", display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, backgroundColor: "#0a0e18", border: "1px solid #1e2d45", borderRadius: 8, padding: "8px 12px" }}>
            <Search size={14} color="#475569" />
            <input
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ background: "none", border: "none", outline: "none", color: "#e2e8f0", fontSize: 13, width: "100%" }}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ ...input, width: 140 }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="suspended">Suspended</option>
          </select>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            style={{ ...input, width: 160 }}
          >
            <option value="all">All Plans</option>
            {planOptions.map((plan) => <option key={plan.value} value={plan.value}>{plan.label}</option>)}
          </select>
          <button
            onClick={openAdd}
            style={{
              display: "flex", alignItems: "center", gap: 7, padding: "9px 16px",
              backgroundColor: "#4e9cff", color: "#fff", border: "none", borderRadius: 8,
              fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
            }}
          >
            <Plus size={15} /> Add CA
          </button>
        </div>

        {/* Table */}
        <div style={card}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid #1e2d45" }}>
                {["CA Name", "Contact", "Location", "Plan", "Clients", "Reports", "Credits", "Status", "Actions"].map((h) => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((ca) => (
                <tr
                  key={ca.id}
                  style={{ borderBottom: "1px solid #1e2d45", transition: "background 0.1s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1a2236")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 8, backgroundColor: "#1e2d45", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#4e9cff", flexShrink: 0 }}>
                        {ca.name.charAt(0)}
                      </div>
                      <div>
                        <button onClick={() => setDetailCA(ca)} style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", background: "none", border: "none", cursor: "pointer", textAlign: "left", padding: 0 }}>
                          {ca.name}
                        </button>
                        <div style={{ fontSize: 11, color: "#475569" }}>{ca.id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{ca.email}</div>
                    <div style={{ fontSize: 12, color: "#475569" }}>{ca.phone}</div>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{ca.city}, {ca.state}</div>
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: planColors[ca.plan || "starter"] ?? "#94a3b8", textTransform: "capitalize" }}>
                      {ca.plan || "starter"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px", fontSize: 13, color: "#e2e8f0", fontWeight: 600 }}>{ca.clients}</td>
                  <td style={{ padding: "14px 16px", fontSize: 13, color: "#e2e8f0", fontWeight: 600 }}>{ca.reports}</td>
                  <td style={{ padding: "14px 16px", fontSize: 13, color: "#a855f7", fontWeight: 600 }}>{ca.credits}</td>
                  <td style={{ padding: "14px 16px" }}>
                    <Badge status={(ca.status || "pending") as "active" | "suspended" | "pending"} />
                  </td>
                  <td style={{ padding: "14px 16px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        onClick={() => openEdit(ca)}
                        style={{ padding: "5px 10px", backgroundColor: "#1e2d45", border: "none", borderRadius: 6, color: "#94a3b8", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      {ca.status !== "pending" && (
                        <button
                          onClick={() => toggleStatus(ca.id)}
                          style={{
                            padding: "5px 10px",
                            backgroundColor: ca.status === "active" ? "rgba(239,68,68,0.1)" : "rgba(46,204,113,0.1)",
                            border: "none",
                            borderRadius: 6,
                            color: ca.status === "active" ? "#ef4444" : "#2ecc71",
                            cursor: "pointer",
                            fontSize: 12,
                          }}
                        >
                          {ca.status === "active" ? "Suspend" : "Activate"}
                        </button>
                      )}
                      {ca.status === "pending" && (
                        <button
                          onClick={() => toggleStatus(ca.id)}
                          style={{ padding: "5px 10px", backgroundColor: "rgba(46,204,113,0.1)", border: "none", borderRadius: 6, color: "#2ecc71", cursor: "pointer", fontSize: 12 }}
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: "#475569" }}>No CAs found matching your filters.</div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modal && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 16, padding: 32, width: 520, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>
                {modal === "add" ? "Add New CA" : "Edit CA"}
              </h2>
              <button onClick={() => setModal(null)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { label: "Full Name / Firm Name", key: "name", placeholder: "e.g. Rajesh Sharma & Associates" },
                { label: "Email Address", key: "email", placeholder: "email@example.com" },
                { label: "Phone Number", key: "phone", placeholder: "+91 XXXXX XXXXX" },
                { label: "City", key: "city", placeholder: "Mumbai" },
                { label: "State", key: "state", placeholder: "Maharashtra" },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, display: "block", marginBottom: 6 }}>{label}</label>
                  <input
                    placeholder={placeholder}
                    value={(form as unknown as Record<string, string>)[key]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    style={input}
                  />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, display: "block", marginBottom: 6 }}>Plan</label>
                <select value={form.plan} onChange={(e) => setForm((f) => ({ ...f, plan: e.target.value }))} style={input}>
                  {planOptions.map((plan) => <option key={plan.value} value={plan.value}>{plan.label}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500, display: "block", marginBottom: 6 }}>Initial Credits</label>
                <input
                  type="number"
                  placeholder="0"
                  value={form.credits}
                  onChange={(e) => setForm((f) => ({ ...f, credits: parseInt(e.target.value) || 0 }))}
                  style={input}
                />
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button
                  onClick={() => setModal(null)}
                  style={{ flex: 1, padding: "10px", backgroundColor: "#1e2d45", border: "none", borderRadius: 8, color: "#94a3b8", cursor: "pointer", fontSize: 14, fontWeight: 600 }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  style={{ flex: 1, padding: "10px", backgroundColor: saving ? "#1e2d45" : "#4e9cff", border: "none", borderRadius: 8, color: "#fff", cursor: saving ? "not-allowed" : "pointer", fontSize: 14, fontWeight: 600 }}
                >
                  {saving ? "Saving..." : modal === "add" ? "Add CA" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detail drawer */}
      {detailCA && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "flex-end", zIndex: 100 }}>
          <div style={{ width: 400, backgroundColor: "#0f1524", borderLeft: "1px solid #1e2d45", height: "100%", overflowY: "auto", padding: 28 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ fontSize: 17, fontWeight: 700, color: "#e2e8f0" }}>CA Details</h2>
              <button onClick={() => setDetailCA(null)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
              <div style={{ width: 52, height: 52, borderRadius: 12, backgroundColor: "#1e2d45", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, color: "#4e9cff" }}>
                {detailCA.name.charAt(0)}
              </div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0" }}>{detailCA.name}</div>
                <div style={{ marginTop: 4 }}><Badge status={(detailCA.status || "pending") as "active" | "suspended" | "pending"} /></div>
              </div>
            </div>
            {[
              { icon: <Mail size={14} />, label: "Email", val: detailCA.email },
              { icon: <Phone size={14} />, label: "Phone", val: detailCA.phone },
              { icon: <MapPin size={14} />, label: "Location", val: `${detailCA.city}, ${detailCA.state}` },
              { icon: <UserCheck size={14} />, label: "Plan", val: detailCA.plan },
              { icon: <Users size={14} />, label: "Clients", val: detailCA.clients },
              { icon: <FileText size={14} />, label: "Reports", val: detailCA.reports },
              { icon: <CreditCard size={14} />, label: "Credits", val: detailCA.credits },
            ].map(({ icon, label, val }) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #1e2d45" }}>
                <span style={{ color: "#475569" }}>{icon}</span>
                <span style={{ fontSize: 12, color: "#475569", width: 80 }}>{label}</span>
                <span style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 500 }}>{val}</span>
              </div>
            ))}
            <div style={{ marginTop: 16, fontSize: 12, color: "#475569" }}>
              <div>Joined: {detailCA.joinedAt}</div>
              <div style={{ marginTop: 4 }}>Last active: {detailCA.lastActive}</div>
              <div style={{ marginTop: 4 }}>Revenue generated: ₹{Number(detailCA.revenue ?? 0).toLocaleString()}</div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <button
                onClick={() => { setDetailCA(null); openEdit(detailCA); }}
                style={{ flex: 1, padding: "9px", backgroundColor: "#4e9cff", border: "none", borderRadius: 8, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
              >
                Edit CA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
