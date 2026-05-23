"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function OtpRequestPage() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) {
      setError("Nomor WhatsApp wajib diisi");
      return;
    }

    try {
      setLoading(true);
      setError("");
      
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber })
      });
      
      const json = await res.json();
      
      if (json.success) {
        // Redirect to OTP verification page, pass phone number via query
        router.push(`/register/otp/verify?phone=${encodeURIComponent(phoneNumber)}`);
      } else {
        setError(json.error || "Gagal meminta OTP");
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan sistem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "var(--bg-primary)" }}>
      <div style={{ backgroundColor: "var(--bg-secondary)", padding: "40px", borderRadius: "12px", width: "100%", maxWidth: "400px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
        <h1 style={{ fontSize: "24px", marginBottom: "10px", textAlign: "center", color: "var(--text-primary)", fontWeight: "bold" }}>Verifikasi WhatsApp</h1>
        <p style={{ textAlign: "center", color: "var(--text-secondary)", fontSize: "14px", marginBottom: "30px", lineHeight: 1.5 }}>
          Masukkan nomor WhatsApp Anda untuk menerima kode OTP. Nomor ini akan digunakan untuk login dan fitur P2Ture lainnya.
        </p>

        {error && <div style={{ color: "#EF4444", marginBottom: "15px", textAlign: "center", fontSize: "14px", padding: "10px", backgroundColor: "rgba(239,68,68,0.1)", borderRadius: "6px" }}>{error}</div>}
        
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div>
            <label style={{ display: "block", marginBottom: "8px", color: "var(--text-secondary)", fontSize: "14px" }}>Nomor WhatsApp</label>
            <input 
              type="text" 
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="input"
              placeholder="Contoh: 628123456789"
              style={{ width: "100%", padding: "12px", borderRadius: "6px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
            />
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
            style={{ width: "100%", padding: "12px", borderRadius: "6px", marginTop: "10px", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? "Mengirim OTP..." : "Kirim Kode OTP"}
          </button>
        </form>

        <div style={{ marginTop: "20px", textAlign: "center", fontSize: "14px", color: "var(--text-secondary)" }}>
          Sudah punya akun? <Link href="/login" style={{ color: "var(--p2t-primary)", textDecoration: "none" }}>Login di sini</Link>
        </div>
      </div>
    </div>
  );
}
