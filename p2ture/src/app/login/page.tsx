"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/chat";

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe] = useState(true);

  // Check if already logged in
  useEffect(() => {
    const user = localStorage.getItem("p2ture_user");
    if (user) {
      // Try auto-login with refresh token
      fetch("/api/auth/refresh", { method: "POST" })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) router.push(redirectTo);
        })
        .catch(() => {});
    }
  }, [redirectTo, router]);

  function validate(): boolean {
    const newErrors: typeof errors = {};
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Format email tidak valid";
    if (!formData.password)
      newErrors.password = "Password tidak boleh kosong";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const existingDeviceToken = localStorage.getItem("p2ture_device_token") || undefined;

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          deviceName: navigator.userAgent.includes("Mobile") ? "Mobile Browser" : "Desktop Browser",
          platform: "web",
          existingDeviceToken,
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setErrors({ general: data.message });
        return;
      }

      // Simpan data di localStorage
      localStorage.setItem("p2ture_device_token", data.data.deviceToken);
      localStorage.setItem("p2ture_user", JSON.stringify(data.data.user));
      if (rememberMe) {
        localStorage.setItem("p2ture_access_token", data.data.accessToken);
      }

      router.push(redirectTo);
    } catch {
      setErrors({ general: "Koneksi gagal. Periksa internet Anda." });
    } finally {
      setIsLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  return (
    <div className="auth-layout">
      <div className="auth-card">
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "52px",
              height: "52px",
              background: "var(--gradient-brand)",
              borderRadius: "16px",
              marginBottom: "16px",
              boxShadow: "0 4px 20px rgba(79, 142, 247, 0.35)",
            }}
          >
            <svg width="28" height="28" viewBox="0 0 44 44" fill="none">
              <circle cx="15" cy="22" r="8" stroke="white" strokeWidth="2.5" opacity="0.8" />
              <circle cx="29" cy="22" r="8" stroke="white" strokeWidth="2.5" opacity="0.8" />
              <circle cx="22" cy="22" r="3" fill="white" />
            </svg>
          </div>
          <h1 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "6px" }}>
            Selamat Datang Kembali
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Masuk ke <span className="gradient-text" style={{ fontWeight: 600 }}>P2Ture</span>
          </p>
        </div>

        {/* Error Banner */}
        {errors.general && (
          <div
            style={{
              padding: "12px 16px",
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.25)",
              borderRadius: "10px",
              color: "#EF4444",
              fontSize: "13px",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" x2="12" y1="8" y2="12"/>
              <line x1="12" x2="12.01" y1="16" y2="16"/>
            </svg>
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div style={{ marginBottom: "16px" }}>
            <label htmlFor="login-email" style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "8px", color: "var(--text-secondary)" }}>
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              placeholder="email@contoh.com"
              value={formData.email}
              onChange={handleChange}
              className="input"
              style={errors.email ? { borderColor: "#EF4444" } : {}}
              autoComplete="email"
              autoFocus
            />
            {errors.email && (
              <p style={{ marginTop: "5px", fontSize: "12px", color: "#EF4444" }}>{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div style={{ marginBottom: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <label htmlFor="login-password" style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-secondary)" }}>
                Password
              </label>
              <Link
                href="/forgot-password"
                style={{ fontSize: "12px", color: "var(--p2t-primary)", textDecoration: "none" }}
              >
                Lupa password?
              </Link>
            </div>
            <div style={{ position: "relative" }}>
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan password"
                value={formData.password}
                onChange={handleChange}
                className="input"
                style={{ paddingRight: "44px", ...(errors.password ? { borderColor: "#EF4444" } : {}) }}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: "4px",
                }}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                    <line x1="1" x2="23" y1="1" y2="23"/>
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                    <circle cx="12" cy="12" r="3"/>
                  </svg>
                )}
              </button>
            </div>
            {errors.password && (
              <p style={{ marginTop: "5px", fontSize: "12px", color: "#EF4444" }}>{errors.password}</p>
            )}
          </div>

          {/* Submit */}
          <button
            id="btn-login"
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: "100%", opacity: isLoading ? 0.7 : 1 }}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span
                  style={{
                    width: "18px", height: "18px",
                    border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white",
                    borderRadius: "50%", animation: "spin 0.8s linear infinite",
                    display: "inline-block",
                  }}
                />
                Masuk...
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                  <polyline points="10 17 15 12 10 7"/>
                  <line x1="15" x2="3" y1="12" y2="12"/>
                </svg>
                Masuk ke P2Ture
              </>
            )}
          </button>
        </form>

        {/* Security note */}
        <div
          style={{
            marginTop: "16px",
            padding: "10px 14px",
            background: "rgba(79, 142, 247, 0.08)",
            borderRadius: "10px",
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "12px",
            color: "var(--text-muted)",
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--p2t-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          Tetap login secara otomatis di perangkat ini
        </div>

        <div className="divider" style={{ margin: "24px 0" }} />

        <p style={{ textAlign: "center", fontSize: "14px", color: "var(--text-secondary)" }}>
          Belum punya akun?{" "}
          <Link
            href="/register"
            style={{ color: "var(--p2t-primary)", fontWeight: 600, textDecoration: "none" }}
          >
            Daftar gratis
          </Link>
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="auth-layout"><div className="auth-card"><p style={{textAlign:'center', color:'var(--text-muted)'}}>Memuat...</p></div></div>}>
      <LoginForm />
    </Suspense>
  );
}
