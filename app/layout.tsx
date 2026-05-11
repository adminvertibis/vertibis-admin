import type { Metadata } from "next";
import "./globals.css";
import AppFrame from "@/components/AppFrame";

export const metadata: Metadata = {
  title: "Vertibis Admin",
  description: "Vertibis CA Partner Platform — Admin Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: "#0a0e18", color: "#e2e8f0", minHeight: "100vh" }}>
        <AppFrame>{children}</AppFrame>
      </body>
    </html>
  );
}
