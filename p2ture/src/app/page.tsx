import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="auth-layout" style={{ flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      {/* Background Grid Pattern */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 0)`,
          backgroundSize: "40px 40px",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Glow Orbs */}
      <div
        style={{
          position: "fixed",
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, rgba(79, 142, 247, 0.15) 0%, transparent 70%)",
          top: "-100px",
          left: "50%",
          transform: "translateX(-50%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      <div
        className="animate-fade-in"
        style={{
          position: "relative",
          zIndex: 1,
          textAlign: "center",
          maxWidth: "680px",
          padding: "0 24px",
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: "80px",
            height: "80px",
            background: "var(--gradient-brand)",
            borderRadius: "24px",
            marginBottom: "28px",
            boxShadow: "0 8px 32px rgba(79, 142, 247, 0.4)",
            animation: "float 3s ease-in-out infinite",
          }}
        >
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
            <circle cx="15" cy="22" r="8" stroke="white" strokeWidth="2.5" opacity="0.8" />
            <circle cx="29" cy="22" r="8" stroke="white" strokeWidth="2.5" opacity="0.8" />
            <path d="M15 14 Q22 8 29 14" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            <path d="M15 30 Q22 36 29 30" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
            <circle cx="22" cy="22" r="3" fill="white" />
            {/* Signal waves */}
            <path d="M4 18 Q7 22 4 26" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
            <path d="M2 15 Q6 22 2 29" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
            <path d="M40 18 Q37 22 40 26" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
            <path d="M42 15 Q38 22 42 29" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity="0.25" />
          </svg>
        </div>

        {/* Brand */}
        <h1
          style={{ fontSize: "52px", fontWeight: 800, lineHeight: 1.1, marginBottom: "12px" }}
        >
          <span className="gradient-text">P2Ture</span>
        </h1>
        <p
          style={{
            fontSize: "15px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            color: "var(--text-muted)",
            marginBottom: "20px",
            fontWeight: 500,
          }}
        >
          Communication for Future
        </p>

        {/* Tagline */}
        <p
          style={{
            fontSize: "18px",
            color: "var(--text-secondary)",
            lineHeight: 1.7,
            marginBottom: "48px",
            maxWidth: "480px",
            margin: "0 auto 48px",
          }}
        >
          Komunikasi peer-to-peer yang{" "}
          <strong style={{ color: "var(--text-primary)" }}>aman</strong>,{" "}
          <strong style={{ color: "var(--text-primary)" }}>cepat</strong>, dan{" "}
          <strong style={{ color: "var(--text-primary)" }}>modern</strong>.
          Chat, telepon, dan meeting dalam satu aplikasi.
        </p>

        {/* Feature Pills */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            justifyContent: "center",
            marginBottom: "48px",
          }}
        >
          {[
            { icon: "🔒", label: "Enkripsi E2E" },
            { icon: "📱", label: "Multi Device" },
            { icon: "📞", label: "Voice Call" },
            { icon: "🎥", label: "Video Call" },
            { icon: "👥", label: "Group Meeting" },
            { icon: "📎", label: "Kirim File" },
          ].map((f) => (
            <span
              key={f.label}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 14px",
                background: "var(--glass-bg)",
                border: "1px solid var(--glass-border)",
                borderRadius: "99px",
                fontSize: "13px",
                color: "var(--text-secondary)",
                backdropFilter: "blur(10px)",
              }}
            >
              {f.icon} {f.label}
            </span>
          ))}
        </div>

        {/* CTA Buttons */}
        <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/register" className="btn btn-primary btn-lg" id="cta-register">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <line x1="19" x2="19" y1="8" y2="14"/>
              <line x1="22" x2="16" y1="11" y2="11"/>
            </svg>
            Mulai Gratis
          </Link>
          <Link href="/login" className="btn btn-secondary btn-lg" id="cta-login">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
              <polyline points="10 17 15 12 10 7"/>
              <line x1="15" x2="3" y1="12" y2="12"/>
            </svg>
            Masuk
          </Link>
        </div>

        {/* Footer note */}
        <p style={{ marginTop: "40px", fontSize: "13px", color: "var(--text-muted)" }}>
          Tersedia di semua perangkat · Android · iOS · Windows · Linux
        </p>

        {/* Platform icons */}
        <div style={{ display: "flex", gap: "20px", justifyContent: "center", marginTop: "16px", opacity: 0.5 }}>
          {["🤖", "🍎", "🪟", "🐧"].map((icon, i) => (
            <span key={i} style={{ fontSize: "20px" }}>{icon}</span>
          ))}
        </div>
      </div>
    </main>
  );
}
