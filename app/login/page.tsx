"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, Zap } from "lucide-react";
import { login } from "@/lib/api";
import { isAdminSession, logout, saveSession } from "@/lib/auth";

const input = {
  width: "100%",
  padding: "12px 14px 12px 40px",
  backgroundColor: "#0a0e18",
  border: "1px solid #1e2d45",
  borderRadius: 8,
  color: "#e2e8f0",
  fontSize: 14,
  outline: "none",
} as const;

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@vertibis.in");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdminSession()) router.replace("/dashboard");
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login(email, password);

      if (response.user.role !== "admin") {
        logout();
        setError("Unauthorized admin access");
        return;
      }

      saveSession(response.access_token, response.user);
      router.replace("/dashboard");
    } catch (err) {
      logout();
      const message = err instanceof Error ? err.message : "Login failed. Please try again.";
      setError(
        message === "Failed to fetch"
          ? "Cannot reach backend API. Check backend URL, HTTPS, CORS, and whether the backend is running."
          : message,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at 20% 20%, rgba(78,156,255,0.16), transparent 28%), #0a0e18",
        display: "grid",
        placeItems: "center",
        padding: 24,
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: 420,
          backgroundColor: "#0f1524",
          border: "1px solid #1e2d45",
          borderRadius: 12,
          padding: 28,
          boxShadow: "0 24px 80px rgba(0,0,0,0.32)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              background: "linear-gradient(135deg, #4e9cff, #2563eb)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <Zap size={21} color="#fff" />
          </div>
          <div>
            <h1 style={{ color: "#e2e8f0", fontSize: 20, fontWeight: 800 }}>Vertibis Admin</h1>
            <p style={{ color: "#64748b", fontSize: 13, marginTop: 2 }}>Secure admin access</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600 }}>Email</span>
            <span style={{ position: "relative" }}>
              <Mail size={16} color="#475569" style={{ position: "absolute", left: 14, top: 13 }} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                style={input}
              />
            </span>
          </label>

          <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600 }}>Password</span>
            <span style={{ position: "relative" }}>
              <Lock size={16} color="#475569" style={{ position: "absolute", left: 14, top: 13 }} />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={input}
              />
            </span>
          </label>

          {error && (
            <div
              style={{
                border: "1px solid rgba(239,68,68,0.35)",
                backgroundColor: "rgba(239,68,68,0.08)",
                color: "#fca5a5",
                borderRadius: 8,
                padding: "10px 12px",
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              height: 44,
              border: "none",
              borderRadius: 8,
              background: loading ? "#1e2d45" : "linear-gradient(135deg, #4e9cff, #2563eb)",
              color: "#fff",
              fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              marginTop: 4,
            }}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
