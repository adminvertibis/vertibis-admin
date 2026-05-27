"use client";

import { useEffect, useMemo, useState } from "react";
import TopBar from "@/components/TopBar";
import { api, CA } from "@/lib/api";
import {
  credits,
  DEFAULT_CLIENT_SIZE_BANDS,
  DEFAULT_CREDIT_PACKS,
  DEFAULT_DASHBOARD_PACKAGES,
  DEFAULT_REPORT_CREDIT_RULES,
  DEFAULT_REPORT_TYPES,
  DashboardPackage,
  ClientSizeBand,
  CreditPack,
  inr,
  ReportCreditRule,
  ReportTypeConfig,
} from "@/lib/pricing-config";
import { BadgeIndianRupee, Boxes, Copy, FileText, Layers3, Package, Save, Users, Zap } from "lucide-react";

const card = { backgroundColor: "#131929", border: "1px solid #1e2d45", borderRadius: 12 } as const;
const input = { width: "100%", padding: "8px 10px", backgroundColor: "#0a0e18", border: "1px solid #1e2d45", borderRadius: 8, color: "#e2e8f0", fontSize: 12, outline: "none" } as const;
const button = { border: "1px solid #1e2d45", borderRadius: 8, backgroundColor: "#0f1524", color: "#cbd5e1", padding: "8px 10px", fontSize: 12, cursor: "pointer" } as const;
const primaryButton = { ...button, backgroundColor: "#4e9cff", borderColor: "#4e9cff", color: "#fff", fontWeight: 700 } as const;

const tabs = [
  { id: "packages", label: "Packages", icon: <Package size={15} /> },
  { id: "sizes", label: "Client Sizes", icon: <Boxes size={15} /> },
  { id: "reports", label: "Report Types", icon: <FileText size={15} /> },
  { id: "matrix", label: "Credit Matrix", icon: <Layers3 size={15} /> },
  { id: "packs", label: "Credit Packs", icon: <Zap size={15} /> },
  { id: "entitlements", label: "Entitlements", icon: <Users size={15} /> },
  { id: "ledger", label: "Credit Ledger", icon: <BadgeIndianRupee size={15} /> },
  { id: "unlocks", label: "Unlock History", icon: <FileText size={15} /> },
  { id: "preview", label: "Preview", icon: <Copy size={15} /> },
];

type LedgerRow = Record<string, unknown>;
type UnlockRow = Record<string, unknown>;

function Panel({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div style={{ ...card, padding: "22px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, marginBottom: 18 }}>
        <div>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 5 }}>{title}</h2>
          <p style={{ fontSize: 13, color: "#64748b" }}>{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}

function StatusPill({ active }: { active: boolean }) {
  return <span style={{ color: active ? "#86efac" : "#fca5a5", fontSize: 12, fontWeight: 700 }}>{active ? "Active" : "Inactive"}</span>;
}

function MatrixCell({
  rule,
  onChange,
}: {
  rule?: ReportCreditRule;
  onChange: (patch: Partial<ReportCreditRule>) => void;
}) {
  if (!rule) return <td style={{ color: "#475569" }}>-</td>;
  return (
    <td>
      <input
        value={rule.creditsRequired ?? ""}
        placeholder="Custom"
        onChange={(event) => onChange({ creditsRequired: event.target.value === "" ? null : Number(event.target.value) })}
        style={{ ...input, width: 86 }}
      />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginTop: 6 }}>
        <input value={rule.suggestedFeeMin ?? ""} placeholder="Fee min" onChange={(event) => onChange({ suggestedFeeMin: Number(event.target.value) || undefined })} style={input} />
        <input value={rule.suggestedFeeMax ?? ""} placeholder="Fee max" onChange={(event) => onChange({ suggestedFeeMax: Number(event.target.value) || undefined })} style={input} />
      </div>
    </td>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("packages");
  const [saved, setSaved] = useState(false);
  const [packages, setPackages] = useState<DashboardPackage[]>(DEFAULT_DASHBOARD_PACKAGES);
  const [sizeBands, setSizeBands] = useState<ClientSizeBand[]>(DEFAULT_CLIENT_SIZE_BANDS);
  const [reportTypes, setReportTypes] = useState<ReportTypeConfig[]>(DEFAULT_REPORT_TYPES);
  const [rules, setRules] = useState<ReportCreditRule[]>(DEFAULT_REPORT_CREDIT_RULES);
  const [packs, setPacks] = useState<CreditPack[]>(DEFAULT_CREDIT_PACKS);
  const [partners, setPartners] = useState<CA[]>([]);
  const [ledger, setLedger] = useState<LedgerRow[]>([]);
  const [unlocks, setUnlocks] = useState<UnlockRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.allSettled([api.cas(), api.creditLedger(), api.reportUnlocks()]).then(([partnerResult, ledgerResult, unlockResult]) => {
      if (partnerResult.status === "fulfilled") setPartners(partnerResult.value);
      if (ledgerResult.status === "fulfilled") setLedger(ledgerResult.value as LedgerRow[]);
      if (unlockResult.status === "fulfilled") setUnlocks(unlockResult.value as UnlockRow[]);
      if (partnerResult.status === "rejected") setError(partnerResult.reason instanceof Error ? partnerResult.reason.message : "Unable to load partners.");
    });
  }, []);

  const orderedPackages = useMemo(() => [...packages].sort((a, b) => a.displayOrder - b.displayOrder), [packages]);
  const orderedReports = useMemo(() => [...reportTypes].sort((a, b) => a.displayOrder - b.displayOrder), [reportTypes]);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  function updatePackage(id: string, patch: Partial<DashboardPackage>) {
    setPackages((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  function duplicatePackage(plan: DashboardPackage) {
    setPackages((items) => [...items, { ...plan, id: `${plan.id}-copy-${Date.now()}`, name: `${plan.name} Copy`, slug: `${plan.slug}-copy`, displayOrder: Math.max(...items.map((item) => item.displayOrder)) + 10 }]);
  }

  function updateRule(id: string, patch: Partial<ReportCreditRule>) {
    setRules((items) => items.map((item) => item.id === id ? { ...item, ...patch } : item));
  }

  async function assignPackage(partner: CA, plan: string) {
    const updated = await api.updateCA(partner.id, { plan });
    setPartners((items) => items.map((item) => item.id === partner.id ? { ...item, ...updated } : item));
  }

  async function adjustCredits(partner: CA, amount: number) {
    const updated = await api.updateCA(partner.id, { credits: Math.max(0, Number(partner.credits ?? 0) + amount) });
    setPartners((items) => items.map((item) => item.id === partner.id ? { ...item, ...updated } : item));
  }

  return (
    <div>
      <TopBar title="Pricing & Entitlement Controls" subtitle="Packages, credit matrix, client limits, report locks, and partner entitlements" />
      <div style={{ padding: 28, display: "grid", gridTemplateColumns: "230px 1fr", gap: 20 }}>
        <div style={{ ...card, padding: 8, height: "fit-content" }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{ ...button, display: "flex", alignItems: "center", gap: 10, width: "100%", marginBottom: 4, backgroundColor: activeTab === tab.id ? "rgba(78,156,255,0.1)" : "transparent", color: activeTab === tab.id ? "#4e9cff" : "#94a3b8", borderColor: "transparent", textAlign: "left" }}
            >
              {tab.icon}{tab.label}
            </button>
          ))}
          <div style={{ marginTop: 14, padding: 12, border: "1px solid #1e2d45", borderRadius: 10, color: "#94a3b8", fontSize: 12, lineHeight: 1.5 }}>
            Config adapter mode. Values are isolated here until persistent pricing tables are enabled.
          </div>
        </div>

        <div>
          {error && <div style={{ ...card, padding: 14, color: "#fca5a5", marginBottom: 14 }}>{error}</div>}

          {activeTab === "packages" && (
            <Panel title="Dashboard Packages" subtitle="Create, edit, activate, duplicate, reorder, and preview partner dashboard subscriptions.">
              <div style={{ display: "grid", gap: 12 }}>
                {orderedPackages.map((plan) => (
                  <div key={plan.id} style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 10, padding: 14, display: "grid", gridTemplateColumns: "1.1fr repeat(5, 120px) 170px", gap: 10, alignItems: "center" }}>
                    <input value={plan.name} onChange={(event) => updatePackage(plan.id, { name: event.target.value })} style={input} />
                    <input value={plan.monthlyPrice ?? ""} placeholder="Monthly" onChange={(event) => updatePackage(plan.id, { monthlyPrice: Number(event.target.value) || undefined })} style={input} />
                    <input value={plan.annualPrice ?? ""} placeholder="Annual" onChange={(event) => updatePackage(plan.id, { annualPrice: Number(event.target.value) || undefined })} style={input} />
                    <input value={plan.clientLimit ?? ""} placeholder="Client limit" onChange={(event) => updatePackage(plan.id, { clientLimit: event.target.value === "" ? null : Number(event.target.value) })} style={input} />
                    <input value={plan.includedCredits ?? 0} placeholder="Credits" onChange={(event) => updatePackage(plan.id, { includedCredits: Number(event.target.value) || 0 })} style={input} />
                    <StatusPill active={plan.isActive} />
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={button} onClick={() => updatePackage(plan.id, { isActive: !plan.isActive })}>{plan.isActive ? "Deactivate" : "Activate"}</button>
                      <button style={button} onClick={() => duplicatePackage(plan)}>Duplicate</button>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={handleSave} style={{ ...primaryButton, marginTop: 18 }}><Save size={14} /> {saved ? "Saved" : "Save Packages"}</button>
            </Panel>
          )}

          {activeTab === "sizes" && (
            <Panel title="Client Size Bands" subtitle="Turnover bands drive report credit requirements. Avoid overlapping ranges in production DB validation.">
              <div style={{ display: "grid", gap: 12 }}>
                {sizeBands.map((band) => (
                  <div key={band.id} style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 10, padding: 14, display: "grid", gridTemplateColumns: "1fr 140px 140px 1fr 90px", gap: 10 }}>
                    <input value={band.label} onChange={(event) => setSizeBands((items) => items.map((item) => item.id === band.id ? { ...item, label: event.target.value } : item))} style={input} />
                    <input value={band.minTurnover ?? ""} placeholder="Min" onChange={(event) => setSizeBands((items) => items.map((item) => item.id === band.id ? { ...item, minTurnover: Number(event.target.value) || 0 } : item))} style={input} />
                    <input value={band.maxTurnover ?? ""} placeholder="Max/custom" onChange={(event) => setSizeBands((items) => items.map((item) => item.id === band.id ? { ...item, maxTurnover: event.target.value === "" ? null : Number(event.target.value) } : item))} style={input} />
                    <input value={band.description ?? ""} onChange={(event) => setSizeBands((items) => items.map((item) => item.id === band.id ? { ...item, description: event.target.value } : item))} style={input} />
                    <StatusPill active={band.isActive} />
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {activeTab === "reports" && (
            <Panel title="Report Types" subtitle="Control client-facing, downloadable, and preview-allowed report products.">
              <div style={{ display: "grid", gap: 12 }}>
                {orderedReports.map((report) => (
                  <div key={report.id} style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 10, padding: 14, display: "grid", gridTemplateColumns: "1fr 160px repeat(3, 100px)", gap: 10, alignItems: "center" }}>
                    <input value={report.name} onChange={(event) => setReportTypes((items) => items.map((item) => item.id === report.id ? { ...item, name: event.target.value } : item))} style={input} />
                    <span style={{ color: "#94a3b8", fontSize: 12 }}>{report.category}</span>
                    <label style={{ color: "#94a3b8", fontSize: 12 }}><input type="checkbox" checked={report.previewAllowed} onChange={(event) => setReportTypes((items) => items.map((item) => item.id === report.id ? { ...item, previewAllowed: event.target.checked } : item))} /> Preview</label>
                    <label style={{ color: "#94a3b8", fontSize: 12 }}><input type="checkbox" checked={report.isDownloadable} onChange={(event) => setReportTypes((items) => items.map((item) => item.id === report.id ? { ...item, isDownloadable: event.target.checked } : item))} /> Download</label>
                    <StatusPill active={report.isActive} />
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {activeTab === "matrix" && (
            <Panel title="Report Credit Matrix" subtitle="Configure credits and suggested fee range by report type and client size.">
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr>{["Report Type", ...sizeBands.map((band) => band.label)].map((heading) => <th key={heading} style={{ textAlign: "left", color: "#94a3b8", fontSize: 11, padding: 10 }}>{heading}</th>)}</tr></thead>
                  <tbody>
                    {orderedReports.map((report) => (
                      <tr key={report.id}>
                        <td style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 700, padding: 10 }}>{report.name}</td>
                        {sizeBands.map((band) => {
                          const matrixRule = rules.find((item) => item.reportTypeId === report.id && item.clientSizeBandId === band.id);
                          return <MatrixCell key={band.id} rule={matrixRule} onChange={(patch) => matrixRule && updateRule(matrixRule.id, patch)} />;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {activeTab === "packs" && (
            <Panel title="Credit Packs" subtitle="Create, edit, deactivate, and preview credit pack cards.">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
                {packs.map((pack) => (
                  <div key={pack.id} style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 10, padding: 14 }}>
                    <input value={pack.name} onChange={(event) => setPacks((items) => items.map((item) => item.id === pack.id ? { ...item, name: event.target.value } : item))} style={input} />
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
                      <input value={pack.credits} onChange={(event) => setPacks((items) => items.map((item) => item.id === pack.id ? { ...item, credits: Number(event.target.value) || 0 } : item))} style={input} />
                      <input value={pack.price} onChange={(event) => setPacks((items) => items.map((item) => item.id === pack.id ? { ...item, price: Number(event.target.value) || 0 } : item))} style={input} />
                    </div>
                    <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 10 }}>Effective {inr(Math.round(pack.price / Math.max(pack.credits, 1)))}/credit</div>
                  </div>
                ))}
              </div>
            </Panel>
          )}

          {activeTab === "entitlements" && (
            <Panel title="Partner Subscription / Entitlement View" subtitle="Assign package, adjust credits, and inspect client usage.">
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead><tr>{["Partner", "Package", "Clients", "Credits", "Status", "Actions"].map((heading) => <th key={heading} style={{ color: "#94a3b8", textAlign: "left", padding: 10, fontSize: 11 }}>{heading}</th>)}</tr></thead>
                  <tbody>
                    {partners.map((partner) => (
                      <tr key={partner.id}>
                        <td style={{ color: "#e2e8f0", padding: 10 }}>{partner.name}<div style={{ color: "#64748b", fontSize: 11 }}>{partner.email}</div></td>
                        <td style={{ padding: 10 }}>
                          <select value={partner.plan || "starter"} onChange={(event) => assignPackage(partner, event.target.value)} style={input}>
                            {orderedPackages.map((plan) => <option key={plan.slug} value={plan.slug}>{plan.name}</option>)}
                          </select>
                        </td>
                        <td style={{ color: "#cbd5e1", padding: 10 }}>{partner.clients ?? 0} / {partner.clientLimit || "plan"}</td>
                        <td style={{ color: "#cbd5e1", padding: 10 }}>{partner.credits ?? 0}</td>
                        <td style={{ padding: 10 }}><StatusPill active={partner.status === "active"} /></td>
                        <td style={{ padding: 10, display: "flex", gap: 6 }}><button style={button} onClick={() => adjustCredits(partner, 25)}>Add 25</button><button style={button} onClick={() => adjustCredits(partner, -10)}>Deduct 10</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          )}

          {activeTab === "ledger" && (
            <Panel title="Credit Ledger" subtitle="Every credit deduction/addition should create a ledger entry.">
              <pre style={{ whiteSpace: "pre-wrap", color: "#cbd5e1", fontSize: 12, lineHeight: 1.6 }}>{JSON.stringify(ledger.slice(0, 20), null, 2) || "[]"}</pre>
            </Panel>
          )}

          {activeTab === "unlocks" && (
            <Panel title="Report Unlock History" subtitle="Unlocked, downloaded, shared, suggested fee shown, and credits consumed.">
              <pre style={{ whiteSpace: "pre-wrap", color: "#cbd5e1", fontSize: 12, lineHeight: 1.6 }}>{JSON.stringify(unlocks.slice(0, 20), null, 2) || "[]"}</pre>
            </Panel>
          )}

          {activeTab === "preview" && (
            <Panel title="Pricing Preview" subtitle="How partner-facing pricing appears from the current config.">
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                {orderedPackages.slice(0, 6).map((plan) => (
                  <div key={plan.id} style={{ backgroundColor: "#0f1524", border: "1px solid #1e2d45", borderRadius: 10, padding: 14 }}>
                    <div style={{ color: "#e2e8f0", fontWeight: 700 }}>{plan.name}</div>
                    <div style={{ color: "#4e9cff", fontSize: 20, fontWeight: 800, marginTop: 8 }}>{plan.annualPrice ? `${inr(plan.annualPrice)}/yr` : "Custom"}</div>
                    <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 6 }}>{plan.clientLimit ? `${plan.clientLimit} clients` : "Custom clients"} | {plan.includedCredits || 0} included credits</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 18, color: "#94a3b8", fontSize: 13 }}>Example matrix: Detailed 2-Year + Medium = {credits(rules.find((rule) => rule.reportTypeId === "report-detailed-2y" && rule.clientSizeBandId === "size-medium")?.creditsRequired)}.</div>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
