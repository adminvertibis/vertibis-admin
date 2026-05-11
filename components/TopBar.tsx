"use client";

import { Bell, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { getStoredUser } from "@/lib/auth";

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export default function TopBar({ title, subtitle }: TopBarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [initial, setInitial] = useState("A");

  useEffect(() => {
    const user = getStoredUser();
    const label = user?.name || user?.email || "Admin";
    setInitial(label.slice(0, 1).toUpperCase());
  }, []);

  return (
    <header
      style={{
        height: 64,
        backgroundColor: "#0a0e18",
        borderBottom: "1px solid #1e2d45",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <div>
        <h1 style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0", lineHeight: 1.2 }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{subtitle}</p>}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Search */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            background: "#131929",
            border: `1px solid ${searchFocused ? "#4e9cff" : "#1e2d45"}`,
            borderRadius: 8,
            padding: "7px 12px",
            transition: "border-color 0.15s",
            width: 220,
          }}
        >
          <Search size={14} color="#475569" />
          <input
            placeholder="Search..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            style={{
              background: "none",
              border: "none",
              outline: "none",
              color: "#e2e8f0",
              fontSize: 13,
              width: "100%",
            }}
          />
        </div>

        {/* Notifications */}
        <button
          style={{
            position: "relative",
            width: 36,
            height: 36,
            borderRadius: 8,
            background: "#131929",
            border: "1px solid #1e2d45",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "border-color 0.15s",
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#4e9cff")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.borderColor = "#1e2d45")}
        >
          <Bell size={15} color="#94a3b8" />
          <span
            style={{
              position: "absolute",
              top: 6,
              right: 6,
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: "#ef4444",
              border: "2px solid #0a0e18",
            }}
          />
        </button>

        {/* Avatar */}
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #4e9cff, #a855f7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 700,
            color: "#fff",
            cursor: "pointer",
          }}
        >
          {initial}
        </div>
      </div>
    </header>
  );
}
