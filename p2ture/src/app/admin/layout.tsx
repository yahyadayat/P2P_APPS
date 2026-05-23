"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Hide sidebar on login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div style={{ display: "flex", height: "100vh", backgroundColor: "var(--bg-primary)" }}>
      {/* Sidebar */}
      <aside style={{ width: "250px", backgroundColor: "var(--bg-secondary)", borderRight: "1px solid var(--border-color)", padding: "20px", display: "flex", flexDirection: "column" }}>
        <h2 style={{ color: "var(--p2t-primary)", marginBottom: "30px", fontWeight: "bold", fontSize: "20px" }}>Admin Panel</h2>
        
        <nav style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <Link 
            href="/admin/dashboard" 
            style={{ 
              padding: "10px 15px", 
              borderRadius: "8px", 
              backgroundColor: pathname === "/admin/dashboard" ? "var(--bg-hover)" : "transparent",
              color: pathname === "/admin/dashboard" ? "var(--p2t-primary)" : "var(--text-primary)",
              textDecoration: "none"
            }}
          >
            Dashboard
          </Link>
          <Link 
            href="/admin/users" 
            style={{ 
              padding: "10px 15px", 
              borderRadius: "8px", 
              backgroundColor: pathname === "/admin/users" ? "var(--bg-hover)" : "transparent",
              color: pathname === "/admin/users" ? "var(--p2t-primary)" : "var(--text-primary)",
              textDecoration: "none"
            }}
          >
            Pengguna
          </Link>
          <Link 
            href="/admin/settings/wa" 
            style={{ 
              padding: "10px 15px", 
              borderRadius: "8px", 
              backgroundColor: pathname === "/admin/settings/wa" ? "var(--bg-hover)" : "transparent",
              color: pathname === "/admin/settings/wa" ? "var(--p2t-primary)" : "var(--text-primary)",
              textDecoration: "none"
            }}
          >
            Pengaturan WA
          </Link>
        </nav>

        <div style={{ marginTop: "auto" }}>
          <Link 
            href="/admin/login" 
            style={{ 
              padding: "10px 15px", 
              display: "block",
              color: "#EF4444",
              textDecoration: "none"
            }}
          >
            Logout
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflowY: "auto", padding: "30px" }}>
        {children}
      </main>
    </div>
  );
}
