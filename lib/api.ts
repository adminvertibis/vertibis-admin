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
  status?: "active" | "suspended" | "pending" | string;
  joinedAt?: string;
  lastActive?: string;
  plan?: "starter" | "professional" | "enterprise" | string;
  revenue?: number;
  [key: string]: unknown;
}

export interface Client {
  id: string;
  name: string;
  pan?: string;
  email?: string;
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
  clientName?: string;
  caName?: string;
  generatedAt?: string;
  status?: "completed" | "failed" | "pending" | string;
  credits?: number;
  fileSize?: string;
  format?: string;
  [key: string]: unknown;
}

export interface Transaction {
  id: string;
  caId?: string;
  caName?: string;
  type?: "credit_purchase" | "subscription" | string;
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

function getApiBase() {
  if (!API_BASE) {
    throw new Error("Backend API URL is not configured");
  }

  const base = API_BASE.trim().replace(/\/+$/, "")
  return /^https?:\/\//i.test(base) ? base : `https://${base}`
}

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

async function parseResponse<T>(res: Response, path: string): Promise<T> {
  const contentType = res.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await res.json() : await res.text();

  if (!res.ok) {
    const message =
      typeof payload === "object" && payload && "message" in payload
        ? String((payload as { message: unknown }).message)
        : `API request failed with ${res.status} at ${path}`;
    throw new ApiError(res.status, message);
  }

  return payload as T;
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = getApiBase();
  const token = getToken();

  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  return parseResponse<T>(res, path);
}

export async function login(email: string, password: string) {
  const path = "/api/auth/login";
  const response = await fetch(`${getApiBase()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });

  return parseResponse<LoginResponse>(response, path);
}

export const api = {
  stats: () => apiFetch<AdminStats>("/api/admin/stats"),
  users: () => apiFetch<AdminUser[]>("/api/admin/users"),
  partners: () => apiFetch<CA[]>("/api/admin/partners"),
  cas: () => apiFetch<CA[]>("/api/admin/partners"),
  ca: (id: string) => apiFetch<CA>(`/api/admin/partners/${id}`),
  createCA: (data: Partial<CA>) =>
    apiFetch<CA>("/api/admin/cas", { method: "POST", body: JSON.stringify(data) }),
  updateCA: (id: string, data: Partial<CA>) =>
    apiFetch<CA>(`/api/admin/cas/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  clients: () => apiFetch<Client[]>("/api/admin/clients"),
  reports: () => apiFetch<Report[]>("/api/admin/reports"),
  payments: () => apiFetch<Transaction[]>("/api/admin/payments"),
  transactions: () => apiFetch<Transaction[]>("/api/admin/payments"),
  websiteLeads: () => apiFetch<WebsiteLead[]>("/api/admin/website-leads"),
  scoreDistribution: () => apiFetch<ScoreDistribution[]>("/api/admin/scores/distribution"),
};


