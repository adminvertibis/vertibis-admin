"use client";

import { AdminUser } from "./api";

export function getStoredUser(): AdminUser | null {
  if (typeof window === "undefined") return null;

  const raw = localStorage.getItem("user");
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AdminUser;
  } catch {
    localStorage.removeItem("user");
    return null;
  }
}

export function isAdminSession() {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem("token");
  const user = getStoredUser();
  return Boolean(token && user?.role === "admin");
}

export function saveSession(token: string, user: AdminUser) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function logout() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
