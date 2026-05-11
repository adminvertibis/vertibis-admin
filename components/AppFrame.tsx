"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { isAdminSession } from "@/lib/auth";

export default function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  const isLogin = pathname === "/login";

  useEffect(() => {
    if (isLogin) {
      setAllowed(true);
      return;
    }

    if (!isAdminSession()) {
      setAllowed(false);
      router.replace("/login");
      return;
    }

    setAllowed(true);
  }, [isLogin, pathname, router]);

  if (isLogin) {
    return <>{children}</>;
  }

  if (!allowed) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", color: "#94a3b8" }}>
        Checking admin session...
      </div>
    );
  }

  return (
    <div style={{ display: "flex" }}>
      <Sidebar />
      <main style={{ marginLeft: 240, flex: 1, minHeight: "100vh" }}>{children}</main>
    </div>
  );
}
