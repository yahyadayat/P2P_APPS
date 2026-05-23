"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simplified admin login for now. 
    // TODO: Connect to proper authentication API
    if (email === "admin@admin.com" && password === "admin123") {
      router.push("/admin/dashboard");
    } else {
      setError("Email atau Password salah!");
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "var(--bg-primary)" }}>
      <div style={{ backgroundColor: "var(--bg-secondary)", padding: "40px", borderRadius: "12px", width: "100%", maxWidth: "400px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
        <h1 style={{ fontSize: "24px", marginBottom: "20px", textAlign: "center", color: "var(--text-primary)" }}>Login Admin</h1>
        {error && <div style={{ color: "#EF4444", marginBottom: "15px", textAlign: "center", fontSize: "14px", padding: "10px", backgroundColor: "rgba(239,68,68,0.1)", borderRadius: "6px" }}>{error}</div>}
        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-secondary)", fontSize: "14px" }}>Email Admin</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="admin@admin.com"
              required
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
            />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-secondary)", fontSize: "14px" }}>Password Admin</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              required
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: "100%", padding: "12px", borderRadius: "6px", marginTop: "10px" }}>
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
