"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function OtpVerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams.get("phone") || "";
  
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!phone) {
      router.push("/register/otp");
    }
  }, [phone, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || code.length !== 4) {
      setError("Masukkan 4 digit kode OTP");
      return;
    }

    try {
      setLoading(true);
      setError("");
      
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: phone, code })
      });
      
      const json = await res.json();
      
      if (json.success) {
        // Simpan token registrasi ke sessionStorage
        if (json.registrationToken) {
          sessionStorage.setItem("registrationToken", json.registrationToken);
        }
        // Redirect to registration page with the verified phone number
        router.push(`/register?phone=${encodeURIComponent(phone)}&verified=true`);
      } else {
        setError(json.error || "Kode OTP salah atau kadaluarsa");
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan sistem");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setLoading(true);
      setError("");
      
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: phone })
      });
      
      const json = await res.json();
      
      if (json.success) {
        alert("Kode OTP baru telah dikirim");
      } else {
        setError(json.error || "Gagal mengirim ulang OTP");
      }
    } catch (err) {
      console.error(err);
      setError("Terjadi kesalahan sistem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: "var(--bg-secondary)", padding: "40px", borderRadius: "12px", width: "100%", maxWidth: "400px", boxShadow: "0 4px 6px rgba(0,0,0,0.1)" }}>
      <h1 style={{ fontSize: "24px", marginBottom: "10px", textAlign: "center", color: "var(--text-primary)", fontWeight: "bold" }}>Verifikasi OTP</h1>
      <p style={{ textAlign: "center", color: "var(--text-secondary)", fontSize: "14px", marginBottom: "30px", lineHeight: 1.5 }}>
        Masukkan 4 digit kode OTP yang telah dikirim ke nomor WhatsApp <strong>{phone}</strong>
      </p>

      {error && <div style={{ color: "#EF4444", marginBottom: "15px", textAlign: "center", fontSize: "14px", padding: "10px", backgroundColor: "rgba(239,68,68,0.1)", borderRadius: "6px" }}>{error}</div>}
      
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <div>
          <input 
            type="text" 
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
            className="input"
            placeholder="0000"
            maxLength={4}
            style={{ width: "100%", padding: "15px", borderRadius: "6px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)", fontSize: "24px", textAlign: "center", letterSpacing: "10px" }}
          />
        </div>
        
        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={loading || code.length !== 4}
          style={{ width: "100%", padding: "12px", borderRadius: "6px", marginTop: "10px", opacity: (loading || code.length !== 4) ? 0.7 : 1 }}
        >
          {loading ? "Memverifikasi..." : "Verifikasi"}
        </button>
      </form>

      <div style={{ marginTop: "20px", textAlign: "center", fontSize: "14px", color: "var(--text-secondary)" }}>
        Belum menerima kode? <button onClick={handleResend} style={{ color: "var(--p2t-primary)", background: "none", border: "none", cursor: "pointer", padding: 0, fontSize: "14px" }}>Kirim Ulang</button>
        <br />
        <br />
        <Link href="/register/otp" style={{ color: "var(--text-muted)", textDecoration: "none" }}>Ganti nomor WhatsApp</Link>
      </div>
    </div>
  );
}

export default function OtpVerifyPage() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", backgroundColor: "var(--bg-primary)" }}>
      <Suspense fallback={<div>Memuat...</div>}>
        <OtpVerifyForm />
      </Suspense>
    </div>
  );
}
