"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface FormData {
  displayName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  displayName?: string;
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    displayName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1); // 1 = form, 2 = success

  const [registrationToken, setRegistrationToken] = useState<string | null>(null);

  useEffect(() => {
    const token = sessionStorage.getItem("registrationToken");
    if (!token) {
      router.push("/register/otp");
    } else {
      setRegistrationToken(token);
    }
  }, [router]);

  function validate(): boolean {
    const newErrors: FormErrors = {};

    if (!formData.displayName.trim() || formData.displayName.length < 2)
      newErrors.displayName = "Nama minimal 2 karakter";
    if (!formData.username.trim() || formData.username.length < 3)
      newErrors.username = "Username minimal 3 karakter";
    if (!/^[a-zA-Z0-9_]+$/.test(formData.username))
      newErrors.username = "Username hanya boleh huruf, angka, underscore";
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Format email tidak valid";
    if (!formData.password || formData.password.length < 8)
      newErrors.password = "Password minimal 8 karakter";
    if (!/(?=.*[0-9])/.test(formData.password))
      newErrors.password = "Password harus mengandung angka";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Password tidak cocok";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    if (!registrationToken) {
      setErrors({ general: "Token registrasi tidak valid. Silakan verifikasi nomor WA Anda kembali." });
      return;
    }

    setIsLoading(true);
    setErrors({});

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: formData.displayName,
          username: formData.username,
          email: formData.email,
          password: formData.password,
          registrationToken,
          deviceName: navigator.userAgent.includes("Mobile") ? "Mobile Browser" : "Desktop Browser",
          platform: "web",
        }),
      });

      const data = await res.json();

      if (!data.success) {
        setErrors({ general: data.message || data.error });
        return;
      }

      // Simpan device token ke localStorage
      localStorage.setItem("p2ture_device_token", data.data.deviceToken);
      localStorage.setItem("p2ture_user", JSON.stringify(data.data.user));

      sessionStorage.removeItem("registrationToken");
      setStep(2);
      setTimeout(() => router.push("/chat"), 1500);
    } catch {
      setErrors({ general: "Koneksi gagal. Periksa internet Anda." });
    } finally {
      setIsLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  if (step === 2) {
    return (
      <div className="auth-layout">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <div
            style={{
              width: "72px",
              height: "72px",
              background: "rgba(16, 185, 129, 0.15)",
              border: "2px solid #10B981",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              animation: "fadeIn 0.4s ease",
            }}
          >
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <h2 style={{ fontSize: "24px", fontWeight: 700, marginBottom: "8px" }}>
            Akun Berhasil Dibuat! 🎉
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Mengarahkan ke halaman chat...
          </p>
        </div>
      </div>
    );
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
            Buat Akun P2Ture
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "14px" }}>
            Bergabung dan mulai berkomunikasi dengan aman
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
          {/* Display Name */}
          <div style={{ marginBottom: "16px" }}>
            <label htmlFor="reg-displayName" style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "8px", color: "var(--text-secondary)" }}>
              Nama Tampilan
            </label>
            <input
              id="reg-displayName"
              name="displayName"
              type="text"
              placeholder="Nama yang terlihat oleh orang lain"
              value={formData.displayName}
              onChange={handleChange}
              className="input"
              style={errors.displayName ? { borderColor: "#EF4444" } : {}}
              autoComplete="name"
            />
            {errors.displayName && (
              <p style={{ marginTop: "5px", fontSize: "12px", color: "#EF4444" }}>{errors.displayName}</p>
            )}
          </div>

          {/* Username */}
          <div style={{ marginBottom: "16px" }}>
            <label htmlFor="reg-username" style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "8px", color: "var(--text-secondary)" }}>
              Username
            </label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", fontSize: "14px" }}>@</span>
              <input
                id="reg-username"
                name="username"
                type="text"
                placeholder="username_unik"
                value={formData.username}
                onChange={handleChange}
                className="input"
                style={{ paddingLeft: "32px", ...(errors.username ? { borderColor: "#EF4444" } : {}) }}
                autoComplete="username"
              />
            </div>
            {errors.username && (
              <p style={{ marginTop: "5px", fontSize: "12px", color: "#EF4444" }}>{errors.username}</p>
            )}
          </div>

          {/* Email */}
          <div style={{ marginBottom: "16px" }}>
            <label htmlFor="reg-email" style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "8px", color: "var(--text-secondary)" }}>
              Email
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              placeholder="email@contoh.com"
              value={formData.email}
              onChange={handleChange}
              className="input"
              style={errors.email ? { borderColor: "#EF4444" } : {}}
              autoComplete="email"
            />
            {errors.email && (
              <p style={{ marginTop: "5px", fontSize: "12px", color: "#EF4444" }}>{errors.email}</p>
            )}
          </div>

          {/* Password */}
          <div style={{ marginBottom: "16px" }}>
            <label htmlFor="reg-password" style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "8px", color: "var(--text-secondary)" }}>
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                id="reg-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Min. 8 karakter + angka"
                value={formData.password}
                onChange={handleChange}
                className="input"
                style={{ paddingRight: "44px", ...(errors.password ? { borderColor: "#EF4444" } : {}) }}
                autoComplete="new-password"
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

          {/* Confirm Password */}
          <div style={{ marginBottom: "24px" }}>
            <label htmlFor="reg-confirmPassword" style={{ display: "block", fontSize: "13px", fontWeight: 500, marginBottom: "8px", color: "var(--text-secondary)" }}>
              Konfirmasi Password
            </label>
            <input
              id="reg-confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Ulangi password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="input"
              style={errors.confirmPassword ? { borderColor: "#EF4444" } : {}}
              autoComplete="new-password"
            />
            {errors.confirmPassword && (
              <p style={{ marginTop: "5px", fontSize: "12px", color: "#EF4444" }}>{errors.confirmPassword}</p>
            )}
          </div>

          {/* Submit */}
          <button
            id="btn-register"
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
                Membuat akun...
              </>
            ) : (
              <>Buat Akun Sekarang</>
            )}
          </button>
        </form>

        <div className="divider" style={{ margin: "24px 0" }} />

        <p style={{ textAlign: "center", fontSize: "14px", color: "var(--text-secondary)" }}>
          Sudah punya akun?{" "}
          <Link
            href="/login"
            style={{ color: "var(--p2t-primary)", fontWeight: 600, textDecoration: "none" }}
          >
            Masuk di sini
          </Link>
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
