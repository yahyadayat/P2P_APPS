"use client";

import { useState } from "react";

type User = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  email: string;
  phoneNumber?: string;
};

export default function SettingsModal({
  user,
  isOpen,
  onClose,
  onUpdateUser,
}: {
  user: User;
  isOpen: boolean;
  onClose: () => void;
  onUpdateUser: (u: User) => void;
}) {
  const [activeTab, setActiveTab] = useState<"profil" | "aplikasi">("profil");
  
  // Profile state
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/users/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, bio, avatarUrl }),
      });
      const data = await res.json();
      if (data.success) {
        // Update local storage
        const stored = localStorage.getItem("p2ture_user");
        if (stored) {
          const parsed = JSON.parse(stored);
          const updated = { ...parsed, ...data.data };
          localStorage.setItem("p2ture_user", JSON.stringify(updated));
          onUpdateUser(updated);
        }
        alert("Profil berhasil diperbarui!");
      } else {
        alert(data.message || "Gagal memperbarui profil");
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan sistem");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error(err);
    } finally {
      localStorage.removeItem("p2ture_user");
      localStorage.removeItem("p2ture_access_token");
      localStorage.removeItem("p2ture_device_token");
      window.location.href = "/login";
    }
  };

  const toggleTheme = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark" || !document.documentElement.hasAttribute("data-theme");
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "light");
      localStorage.setItem("p2ture_theme", "light");
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("p2ture_theme", "dark");
    }
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,0.6)", backdropFilter: "blur(5px)"
    }}>
      <div className="card" style={{ width: "90%", maxWidth: "500px", padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: "18px", fontWeight: 600 }}>Pengaturan</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid var(--border-color)" }}>
          <button 
            style={{ 
              flex: 1, padding: "12px", background: "transparent", border: "none", cursor: "pointer",
              color: activeTab === "profil" ? "var(--p2t-primary)" : "var(--text-muted)",
              borderBottom: activeTab === "profil" ? "2px solid var(--p2t-primary)" : "2px solid transparent",
              fontWeight: activeTab === "profil" ? 600 : 400
            }}
            onClick={() => setActiveTab("profil")}
          >
            Profil Pribadi
          </button>
          <button 
            style={{ 
              flex: 1, padding: "12px", background: "transparent", border: "none", cursor: "pointer",
              color: activeTab === "aplikasi" ? "var(--p2t-primary)" : "var(--text-muted)",
              borderBottom: activeTab === "aplikasi" ? "2px solid var(--p2t-primary)" : "2px solid transparent",
              fontWeight: activeTab === "aplikasi" ? 600 : 400
            }}
            onClick={() => setActiveTab("aplikasi")}
          >
            Aplikasi
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: "24px", maxHeight: "60vh", overflowY: "auto" }}>
          {activeTab === "profil" && (
            <form onSubmit={handleSaveProfile} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "8px" }}>
                <div className="avatar avatar-xl" style={{ fontSize: "24px" }}>
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
                  ) : (
                    displayName.charAt(0).toUpperCase()
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Avatar URL</label>
                  <input type="text" className="input" value={avatarUrl} onChange={e => setAvatarUrl(e.target.value)} placeholder="https://example.com/avatar.jpg" />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Nomor Handphone (Read-only)</label>
                <input type="text" className="input" value={user.phoneNumber || "Belum diatur"} disabled style={{ opacity: 0.7 }} />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Username (Read-only)</label>
                <input type="text" className="input" value={`@${user.username}`} disabled style={{ opacity: 0.7 }} />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Nama Tampilan</label>
                <input type="text" className="input" value={displayName} onChange={e => setDisplayName(e.target.value)} required />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", color: "var(--text-muted)", marginBottom: "4px" }}>Bio / Status</label>
                <textarea className="input" value={bio} onChange={e => setBio(e.target.value)} placeholder="Tuliskan sesuatu tentang Anda..." rows={3} style={{ resize: "none" }} />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? "Menyimpan..." : "Simpan Profil"}
                </button>
              </div>
            </form>
          )}

          {activeTab === "aplikasi" && (
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "16px", borderBottom: "1px solid var(--border-color)" }}>
                <div>
                  <h3 style={{ fontSize: "14px", fontWeight: 600 }}>Tema Tampilan</h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Ubah antara mode gelap dan terang</p>
                </div>
                <button onClick={toggleTheme} className="btn btn-secondary btn-sm">
                  Ubah Tema
                </button>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "16px", borderBottom: "1px solid var(--border-color)" }}>
                <div>
                  <h3 style={{ fontSize: "14px", fontWeight: 600, color: "var(--p2t-danger)" }}>Keluar Akun</h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>Akhiri sesi Anda di perangkat ini</p>
                </div>
                <button onClick={handleLogout} className="btn btn-danger btn-sm">
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
