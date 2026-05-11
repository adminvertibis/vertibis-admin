"use client";

import { useCallback, useEffect, useState } from "react";
import {
  api,
  AdminStats,
  AdminUser,
  ApiError,
  CA,
  Client,
  Report,
  ScoreDistribution,
  Transaction,
  WebsiteLead,
} from "./api";
import { logout } from "./auth";

type Status = "loading" | "success" | "error";

function useApiData<T>(fetcher: () => Promise<T>, initialData: T) {
  const [data, setData] = useState<T>(initialData);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
      setStatus("success");
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        logout();
        window.location.replace("/login");
        return;
      }
      setError(err instanceof Error ? err.message : "Unable to load data from backend.");
      setStatus("error");
    }
  }, [fetcher]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, status, error, reload: load };
}

export function useStats() {
  return useApiData<AdminStats>(api.stats, {});
}

export function useUsers() {
  return useApiData<AdminUser[]>(api.users, []);
}

export function useCAs() {
  return useApiData<CA[]>(api.cas, []);
}

export function useClients() {
  return useApiData<Client[]>(api.clients, []);
}

export function useReports() {
  return useApiData<Report[]>(api.reports, []);
}

export function useTransactions() {
  return useApiData<Transaction[]>(api.transactions, []);
}

export function useWebsiteLeads() {
  return useApiData<WebsiteLead[]>(api.websiteLeads, []);
}

export function useScoreDistribution() {
  return useApiData<ScoreDistribution[]>(api.scoreDistribution, []);
}
