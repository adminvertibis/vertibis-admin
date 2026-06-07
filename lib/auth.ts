"use client";

import { AdminUser } from "./api";

const SESSION_COOKIE = "vertibis_admin_session";

function setSessionMarker() {
  if (typeof window === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${SESSION_COOKIE}=1; Path=/; Max-Age=28800; SameSite=Lax${secure}`;
}

function clearSessionMarker() {
  if (typeof window === "undefined") return;
  document.cookie = `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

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
  setSessionMarker();
}

export function logout() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  clearSessionMarker();
}
