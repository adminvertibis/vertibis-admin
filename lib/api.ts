export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface AdminUser {
  id?: string | number;
  name?: string;
  email: string;
  role: string;
  [key: string]: unknown;
}

export interface LoginResponse {
  access_token: string;
  user: AdminUser;
}

export interface AdminStats {
  totalCAs?: number;
  activeCAs?: number;
  totalClients?: number;
  activeClients?: number;
  totalReports?: number;
  reportsThisMonth?: number;
  totalRevenue?: number;
  revenueThisMonth?: number;
  creditsUsed?: number;
  creditsAvailable?: number;
  pendingApprovals?: number;
  avgReportsPerCA?: number;
  averageScore?: number;
  [key: string]: unknown;
}

export interface CA {
  id: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  state?: string;
  clients?: number;
  reports?: number;
  credits?: number;
  clientLimit?: number;
  currentClientCount?: number;
  renewalDate?: string;
  subscriptionStatus?: string;
  planExpiry?: string;
  status?: "active" | "suspended" | "pending" | string;
  joinedAt?: string;
  lastActive?: string;
  plan?: "starter" | "firm" | "enterprise" | string;
  revenue?: number;
  [key: string]: unknown;
}

export interface Client {
  id: string;
  name: string;
  pan?: string;
  gstin?: string;
  email?: string;
  phone?: string;
  caId?: string;
  caName?: string;
  reports?: number;
  lastReport?: string;
  status?: "active" | "inactive" | string;
  filingType?: string;
  [key: string]: unknown;
}

export interface Report {
  id: string;
  type?: string;
  reportNumber?: string;
  clientName?: string;
  caName?: string;
  generatedAt?: string;
  status?: "completed" | "failed" | "pending" | string;
  credits?: number;
  price?: number;
  score?: number;
  fileSize?: string;
  format?: string;
  [key: string]: unknown;
}

export interface Transaction {
  id: string;
  caId?: string;
  caName?: string;
  type?: "credit_purchase" | "subscription" | "report_usage" | string;
  amount?: number;
  credits?: number;
  date?: string;
  status?: "completed" | "failed" | "pending" | string;
  method?: string;
  [key: string]: unknown;
}

export interface WebsiteLead {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  source?: string;
  status?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface ScoreDistribution {
  label?: string;
  range?: string;
  score?: string | number;
  count?: number;
  [key: string]: unknown;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type Recordish = Record<string, unknown>;

function asRecord(value: unknown): Recordish {
  return value && typeof value === "object" ? value as Recordish : {};
}

function getApiBase() {
  if (!API_BASE) {
    throw new Error("Backend API URL is not configured");
  }

  const base = API_BASE.trim().replace(/\/+$/, "");
  return /^https?:\/\//i.test(base) ? base : `https://${base}`;
}

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

function extractMessage(payload: unknown, path: string, status: number) {
  if (typeof payload === "string" && payload) return payload;
  const record = asRecord(payload);
  const message = record.message ?? record.detail ?? record.error;
  if (typeof message === "string") return message;
  if (Array.isArray(message)) return message.map(String).join("; ");
  return `API request failed with ${status} at ${path}`;
}

async function parseResponse<T>(res: Response, path: string): Promise<T> {
  const contentType = res.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await res.json().catch(() => null) : await res.text().catch(() => "");

  if (!res.ok) {
    throw new ApiError(res.status, extractMessage(payload, path, res.status));
  }

  return payload as T;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${getApiBase()}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  return parseResponse<T>(res, path);
}

function itemsFrom<T>(payload: unknown, key?: string): T[] {
  if (Array.isArray(payload)) return payload as T[];
  const record = asRecord(payload);
  const candidates = [key, "items", "reports", "transactions", "distribution", "data", "results"].filter(Boolean) as string[];
  for (const candidate of candidates) {
    if (Array.isArray(record[candidate])) return record[candidate] as T[];
  }
  return [];
}

function normalizeStats(raw: unknown): AdminStats {
  const item = asRecord(raw);
  const totalCAs = Number(item.totalCAs ?? item.total_partners ?? 0);
  const totalReports = Number(item.totalReports ?? item.total_reports ?? 0);
  return {
    ...item,
    totalCAs,
    activeCAs: Number(item.activeCAs ?? item.active_partners ?? 0),
    pendingApprovals: Number(item.pendingApprovals ?? item.pending_approvals ?? 0),
    totalClients: Number(item.totalClients ?? item.total_clients ?? 0),
    activeClients: Number(item.activeClients ?? item.total_clients ?? 0),
    totalReports,
    reportsThisMonth: Number(item.reportsThisMonth ?? item.total_reports ?? 0),
    creditsUsed: Number(item.creditsUsed ?? item.credits_used ?? 0),
    creditsAvailable: Number(item.creditsAvailable ?? item.credits_remaining ?? 0),
    averageScore: Number(item.averageScore ?? item.average_score ?? item.avg_health_score ?? 0),
    avgReportsPerCA: totalCAs ? Number((totalReports / totalCAs).toFixed(1)) : 0,
  };
}

function normalizeCA(raw: unknown): CA {
  const item = asRecord(raw);
  return {
    ...item,
    id: String(item.id ?? ""),
    name: String(item.name ?? item.firm_name ?? "Partner Firm"),
    email: String(item.email ?? ""),
    phone: item.phone ? String(item.phone) : undefined,
    clients: Number(item.clients ?? item.total_clients ?? 0),
    reports: Number(item.reports ?? item.total_reports ?? 0),
    credits: Number(item.credits ?? item.credits_balance ?? 0),
    status: String(item.status ?? "pending"),
    plan: String(item.plan ?? "starter"),
    clientLimit: Number(item.clientLimit ?? item.client_limit_override ?? 0),
    currentClientCount: Number(item.currentClientCount ?? item.clients ?? item.total_clients ?? 0),
    subscriptionStatus: String(item.subscriptionStatus ?? item.status ?? "pending"),
    planExpiry: item.planExpiry ? String(item.planExpiry) : String(item.plan_expires_at ?? ""),
    joinedAt: item.joinedAt ? String(item.joinedAt) : String(item.created_at ?? ""),
    lastActive: item.lastActive ? String(item.lastActive) : String(item.updated_at ?? ""),
    revenue: Number(item.revenue ?? 0),
  };
}

function normalizeClient(raw: unknown): Client {
  const item = asRecord(raw);
  return {
    ...item,
    id: String(item.id ?? ""),
    name: String(item.name ?? item.business_name ?? "Client"),
    gstin: item.gstin ? String(item.gstin) : undefined,
    email: item.email ? String(item.email) : undefined,
    phone: item.phone ? String(item.phone) : undefined,
    caId: item.caId ? String(item.caId) : String(item.partner_id ?? ""),
    caName: item.caName ? String(item.caName) : undefined,
    status: String(item.status ?? item.consent_status ?? "active"),
    filingType: item.filingType ? String(item.filingType) : String(item.industry ?? ""),
  };
}

function normalizeReport(raw: unknown): Report {
  const item = asRecord(raw);
  return {
    ...item,
    id: String(item.id ?? ""),
    type: String(item.type ?? item.report_type ?? item.report_variant ?? "Report"),
    reportNumber: item.reportNumber ? String(item.reportNumber) : String(item.report_number ?? ""),
    clientName: String(item.clientName ?? item.client_name ?? "Client"),
    caName: String(item.caName ?? item.partner_name ?? ""),
    generatedAt: String(item.generatedAt ?? item.generated_at ?? item.score_date ?? ""),
    status: String(item.status ?? item.report_status ?? "completed"),
    credits: Number(item.credits ?? item.credits_used ?? 1),
    price: Number(item.price ?? item.report_price ?? 0),
    score: Number(item.score ?? item.health_score ?? item.total_score ?? 0),
    format: String(item.format ?? "PDF"),
  };
}

function partnerPayload(data: Partial<CA>) {
  return {
    name: data.name,
    email: data.email,
    phone: data.phone,
    firm_type: "CA",
    contact_name: data.name,
    credits_balance: data.credits,
    plan: data.plan,
    client_limit_override: data.clientLimit,
    status: data.status,
  };
}

export async function login(email: string, password: string) {
  const path = "/api/auth/admin/login";
  const response = await fetch(`${getApiBase()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  return parseResponse<LoginResponse>(response, path);
}

export const api = {
  stats: async () => normalizeStats(await apiFetch<unknown>("/api/admin/stats")),
  users: () => apiFetch<AdminUser[]>("/api/admin/users"),
  partners: async () => itemsFrom<unknown>(await apiFetch<unknown>("/api/admin/partners")).map(normalizeCA),
  cas: async () => itemsFrom<unknown>(await apiFetch<unknown>("/api/admin/partners")).map(normalizeCA),
  ca: async (id: string) => normalizeCA(await apiFetch<unknown>(`/api/admin/partners/${id}`)),
  createCA: async (data: Partial<CA>) =>
    normalizeCA(await apiFetch<unknown>("/api/admin/partners", { method: "POST", body: JSON.stringify(partnerPayload({ ...data, status: data.status ?? "active" })) })),
  updateCA: async (id: string, data: Partial<CA>) =>
    normalizeCA(await apiFetch<unknown>(`/api/admin/partners/${id}`, { method: "PUT", body: JSON.stringify(partnerPayload(data)) })),
  clients: async () => itemsFrom<unknown>(await apiFetch<unknown>("/api/admin/clients")).map(normalizeClient),
  reports: async () => itemsFrom<unknown>(await apiFetch<unknown>("/api/admin/reports")).map(normalizeReport),
  payments: async () => itemsFrom<Transaction>(await apiFetch<unknown>("/api/admin/payments")),
  transactions: async () => itemsFrom<Transaction>(await apiFetch<unknown>("/api/admin/payments")),
  pricingConfig: () => apiFetch<unknown>("/api/admin/pricing-config"),
  creditLedger: () => apiFetch<unknown[]>("/api/admin/credit-ledger"),
  reportUnlocks: () => apiFetch<unknown[]>("/api/admin/report-unlocks"),
  websiteLeads: async () => itemsFrom<WebsiteLead>(await apiFetch<unknown>("/api/admin/website-leads")),
  scoreDistribution: async () => itemsFrom<ScoreDistribution>(await apiFetch<unknown>("/api/admin/scores/distribution"), "distribution"),
};
