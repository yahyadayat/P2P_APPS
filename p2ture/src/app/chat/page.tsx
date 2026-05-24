"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { getSocket } from "@/lib/socket";
import { CallProvider, useCall } from "@/components/CallProvider";
import { CallModal } from "@/components/CallModal";
import SettingsModal from "@/components/SettingsModal";

interface User {
  id: string;
  username: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  bio?: string;
  status: string;
}

interface ChatItem {
  id: string;
  type: "direct" | "group";
  name: string;
  avatarUrl?: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  isOnline?: boolean;
}


function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatTime(time?: string): string {
  return time || "";
}

export default function ChatPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [chats, setChats] = useState<ChatItem[]>([]);
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDark] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    // Load user from localStorage
    const stored = localStorage.getItem("p2ture_user");
    if (!stored) {
      router.push("/login");
      return;
    }
    try {
      const parsedUser = JSON.parse(stored);
      setUser(parsedUser);

      // Fetch contacts
      fetch(`/api/contacts?userId=${parsedUser.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            const loadedChats: ChatItem[] = data.data.map((contact: any) => ({
              id: contact.contactUser.id,
              type: "direct",
              name: contact.contactUser.displayName,
              avatarUrl: contact.contactUser.avatarUrl,
              unreadCount: 0,
              isOnline: contact.contactUser.status === "online",
            }));
            setChats(loadedChats);
          }
        })
        .catch(console.error);
    } catch {
      router.push("/login");
    }
  }, [router]);

  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [searchUserQuery, setSearchUserQuery] = useState("");
  const [searchUserResults, setSearchUserResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!searchUserQuery || searchUserQuery.length < 2) {
      setSearchUserResults([]);
      return;
    }
    const delayDebounceFn = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/users/search?q=${encodeURIComponent(searchUserQuery)}&currentUserId=${user?.id}`);
        const data = await res.json();
        if (data.success) {
          setSearchUserResults(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchUserQuery, user?.id]);

  // Global socket listener untuk "delivered" receipt
  useEffect(() => {
    if (!user?.id) return;
    const socket = getSocket();

    const handleGlobalReceive = (data: any) => {
      // Jika pesan diterima, TAPI kita tidak sedang membuka chat dengan pengirim tersebut
      // Maka statusnya adalah "delivered" (terkirim) bukan "read" (dibaca)
      if (selectedChat?.id !== data.senderId && data.id) {
        socket.emit("update-message-status", {
          messageId: data.id,
          senderId: data.senderId,
          receiverId: user.id,
          status: "delivered"
        });

        fetch("/api/messages", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageIds: [data.id], status: "delivered" })
        }).catch(console.error);
      }
    };

    socket.on("receive-message", handleGlobalReceive);
    return () => {
      socket.off("receive-message", handleGlobalReceive);
    };
  }, [user?.id, selectedChat?.id]);

  const handleAddContactAndChat = async (targetUser: any) => {
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentUserId: user?.id, contactUserId: targetUser.id })
      });
      const data = await res.json();
      if (data.success) {
        // Untuk sekarang, kita buat "dummy" chat item, nanti bisa di-replace dengan fetch data chat beneran dari DB
        const newChat: ChatItem = {
          id: targetUser.id,
          type: "direct",
          name: targetUser.displayName,
          unreadCount: 0,
          isOnline: true,
        };
        // Cek apakah chat sudah ada
        const exists = chats.find(c => c.id === targetUser.id);
        if (!exists) {
          setChats(prev => [newChat, ...prev]);
        }

        setSelectedChat(exists || newChat);
        setIsSearchModalOpen(false);
        setSearchUserQuery("");
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat menambahkan kontak");
    }
  };

  const handleLogout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch { }
    localStorage.removeItem("p2ture_user");
    localStorage.removeItem("p2ture_access_token");
    router.push("/login");
  }, [router]);

  const filteredChats = chats.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "var(--bg-primary)" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: "40px", height: "40px", border: "3px solid rgba(79,142,247,0.3)", borderTopColor: "var(--p2t-primary)", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 16px" }} />
          <p style={{ color: "var(--text-muted)", fontSize: "14px" }}>Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <CallProvider currentUserId={user.id}>
      <div className="app-layout" data-theme={isDark ? "dark" : "light"}>
        <CallModal />
        <SettingsModal
          user={user}
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onUpdateUser={setUser}
        />
        {/* Mobile Overlay */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 99, backdropFilter: "blur(4px)" }}
          />
        )}

        {/* SIDEBAR */}
        <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
          {/* Sidebar Header */}
          <div
            style={{
              padding: "16px",
              borderBottom: "1px solid var(--border-color)",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            {/* Logo */}
            <div
              style={{
                width: "36px", height: "36px",
                background: "var(--gradient-brand)",
                borderRadius: "10px",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 44 44" fill="none">
                <circle cx="15" cy="22" r="8" stroke="white" strokeWidth="2.5" opacity="0.8" />
                <circle cx="29" cy="22" r="8" stroke="white" strokeWidth="2.5" opacity="0.8" />
                <circle cx="22" cy="22" r="3" fill="white" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <h2 className="gradient-text" style={{ fontWeight: 700, fontSize: "16px", lineHeight: 1 }}>P2Ture</h2>
              <p style={{ fontSize: "10px", color: "var(--text-muted)", marginTop: "2px" }}>Communication for Future</p>
            </div>
            {/* New Chat Button */}
            <button className="btn btn-icon btn-ghost" title="Chat baru" id="btn-new-chat" onClick={() => setIsSearchModalOpen(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <line x1="12" x2="12" y1="8" y2="16" />
                <line x1="8" x2="16" y1="12" y2="12" />
              </svg>
            </button>
          </div>

          {/* Search */}
          <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border-color)" }}>
            <div className="input-group">
              <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                id="chat-search"
                type="text"
                placeholder="Cari percakapan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input"
                style={{ paddingLeft: "40px", background: "var(--bg-tertiary)", fontSize: "13px" }}
              />
            </div>
          </div>

          {/* Chat List */}
          <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
            {filteredChats.length === 0 ? (
              <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)" }}>
                <p style={{ fontSize: "14px" }}>Tidak ada hasil</p>
              </div>
            ) : (
              filteredChats.map((chat) => (
                <button
                  key={chat.id}
                  id={`chat-item-${chat.id}`}
                  onClick={() => { setSelectedChat(chat); setSidebarOpen(false); }}
                  style={{
                    width: "100%", display: "flex", alignItems: "center", gap: "12px",
                    padding: "12px 16px", background: selectedChat?.id === chat.id ? "var(--bg-hover)" : "transparent",
                    border: "none", cursor: "pointer", textAlign: "left",
                    borderRadius: "0",
                    transition: "background var(--transition-fast)",
                    borderLeft: selectedChat?.id === chat.id ? "3px solid var(--p2t-primary)" : "3px solid transparent",
                  }}
                  onMouseEnter={(e) => { if (selectedChat?.id !== chat.id) e.currentTarget.style.background = "var(--bg-hover)"; }}
                  onMouseLeave={(e) => { if (selectedChat?.id !== chat.id) e.currentTarget.style.background = "transparent"; }}
                >
                  {/* Avatar */}
                  <div style={{ position: "relative", flexShrink: 0 }}>
                    <div
                      className="avatar"
                      style={{
                        width: "46px", height: "46px", fontSize: "17px",
                        background: chat.type === "group"
                          ? "linear-gradient(135deg, #8B5CF6, #4F8EF7)"
                          : "var(--gradient-brand)",
                      }}
                    >
                      {chat.type === "group" ? (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        </svg>
                      ) : (
                        getInitials(chat.name)
                      )}
                    </div>
                    {chat.isOnline && (
                      <div
                        style={{
                          width: "11px", height: "11px", background: "var(--p2t-success)",
                          borderRadius: "50%", border: "2px solid var(--bg-primary)",
                          position: "absolute", bottom: "1px", right: "1px",
                        }}
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3px" }}>
                      <span style={{ fontSize: "14px", fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {chat.name}
                      </span>
                      <span style={{ fontSize: "11px", color: chat.unreadCount > 0 ? "var(--p2t-primary)" : "var(--text-muted)", flexShrink: 0, marginLeft: "8px" }}>
                        {formatTime(chat.lastMessageTime)}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <p style={{ fontSize: "12px", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>
                        {chat.lastMessage}
                      </p>
                      {chat.unreadCount > 0 && (
                        <span className="badge" style={{ marginLeft: "8px", flexShrink: 0 }}>
                          {chat.unreadCount > 99 ? "99+" : chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* User Profile Footer */}
          <div style={{ padding: "16px", borderTop: "1px solid var(--border-color)", display: "flex", alignItems: "center", gap: "12px", background: "var(--bg-tertiary)" }}>
            <div className="avatar avatar-sm" style={{ fontSize: "12px" }}>
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} />
              ) : (
                getInitials(user.displayName)
              )}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "13px", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user.displayName}
              </div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                @{user.username}
              </div>
            </div>
            <button className="btn btn-ghost btn-icon" onClick={() => setIsSettingsOpen(true)} title="Pengaturan">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="main-content">
          {selectedChat ? (
            <ChatWindow chat={selectedChat} currentUser={user} onBack={() => setSidebarOpen(true)} />
          ) : (
            <WelcomeScreen user={user} onOpenSidebar={() => setSidebarOpen(true)} />
          )}
        </main>

        <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

        {/* Search & Add Contact Modal */}
        {isSearchModalOpen && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
            <div style={{ background: "var(--bg-secondary)", width: "100%", maxWidth: "400px", borderRadius: "12px", boxShadow: "0 10px 25px rgba(0,0,0,0.2)", overflow: "hidden" }}>
              <div style={{ padding: "16px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ fontSize: "16px", fontWeight: "bold" }}>Cari Pengguna Baru</h3>
                <button onClick={() => setIsSearchModalOpen(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                </button>
              </div>
              <div style={{ padding: "16px" }}>
                <div className="input-group" style={{ marginBottom: "16px" }}>
                  <svg className="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                  <input
                    type="text"
                    placeholder="Cari username atau nomor HP..."
                    value={searchUserQuery}
                    onChange={(e) => setSearchUserQuery(e.target.value)}
                    className="input"
                    style={{ paddingLeft: "40px" }}
                    autoFocus
                  />
                </div>

                {isSearching ? (
                  <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text-muted)" }}>Mencari...</div>
                ) : searchUserResults.length > 0 ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "300px", overflowY: "auto" }}>
                    {searchUserResults.map((target) => (
                      <div key={target.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px", background: "var(--bg-tertiary)", borderRadius: "8px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div className="avatar" style={{ width: "36px", height: "36px", fontSize: "14px", background: "var(--gradient-brand)" }}>
                            {getInitials(target.displayName)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 500, fontSize: "14px" }}>{target.displayName}</div>
                            <div style={{ fontSize: "12px", color: "var(--text-muted)", display: "flex", gap: "8px" }}>
                              <span>@{target.username}</span>
                              {target.phoneNumber && <span>• {target.phoneNumber}</span>}
                            </div>
                          </div>
                        </div>
                        <button onClick={() => handleAddContactAndChat(target)} className="btn btn-primary" style={{ padding: "6px 12px", fontSize: "12px", borderRadius: "6px" }}>
                          Chat
                        </button>
                      </div>
                    ))}
                  </div>
                ) : searchUserQuery.length >= 2 ? (
                  <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text-muted)", fontSize: "14px" }}>
                    Pengguna tidak ditemukan
                  </div>
                ) : (
                  <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text-muted)", fontSize: "14px" }}>
                    Ketik minimal 2 karakter untuk mencari
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </CallProvider>
  );
}

// ============== WELCOME SCREEN ==============
function WelcomeScreen({ user, onOpenSidebar }: { user: User; onOpenSidebar: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", padding: "40px", textAlign: "center" }}>
      {/* Mobile menu btn */}
      <button
        className="btn btn-ghost btn-icon mobile-only"
        onClick={onOpenSidebar}
        id="btn-open-sidebar"
        style={{ position: "fixed", top: "16px", left: "16px" }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="18" y2="18" />
        </svg>
      </button>

      <div
        style={{
          width: "100px", height: "100px",
          background: "var(--gradient-brand)",
          borderRadius: "32px",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: "28px",
          boxShadow: "0 12px 40px rgba(79, 142, 247, 0.3)",
          animation: "float 3s ease-in-out infinite",
        }}
      >
        <svg width="56" height="56" viewBox="0 0 44 44" fill="none">
          <circle cx="15" cy="22" r="8" stroke="white" strokeWidth="2.5" opacity="0.8" />
          <circle cx="29" cy="22" r="8" stroke="white" strokeWidth="2.5" opacity="0.8" />
          <path d="M15 14 Q22 8 29 14" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          <path d="M15 30 Q22 36 29 30" stroke="white" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
          <circle cx="22" cy="22" r="3" fill="white" />
        </svg>
      </div>

      <h2 style={{ fontSize: "28px", fontWeight: 700, marginBottom: "10px" }}>
        Halo, <span className="gradient-text">{user.displayName}</span>! 👋
      </h2>
      <p style={{ color: "var(--text-secondary)", fontSize: "15px", maxWidth: "400px", lineHeight: 1.7, marginBottom: "32px" }}>
        Pilih percakapan dari daftar untuk mulai chat, atau mulai percakapan baru dengan menekan tombol{" "}
        <strong style={{ color: "var(--text-primary)" }}>+</strong> di sudut kiri atas.
      </p>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center" }}>
        <div
          style={{
            padding: "16px 20px",
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            textAlign: "center",
            minWidth: "120px",
          }}
        >
          <div style={{ fontSize: "28px", marginBottom: "6px" }}>💬</div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>Chat Teks</div>
        </div>
        <div
          style={{
            padding: "16px 20px",
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            textAlign: "center",
            minWidth: "120px",
          }}
        >
          <div style={{ fontSize: "28px", marginBottom: "6px" }}>📞</div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>Voice Call</div>
        </div>
        <div
          style={{
            padding: "16px 20px",
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            textAlign: "center",
            minWidth: "120px",
          }}
        >
          <div style={{ fontSize: "28px", marginBottom: "6px" }}>🎥</div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>Video Call</div>
        </div>
        <div
          style={{
            padding: "16px 20px",
            background: "var(--bg-card)",
            border: "1px solid var(--border-color)",
            borderRadius: "14px",
            textAlign: "center",
            minWidth: "120px",
          }}
        >
          <div style={{ fontSize: "28px", marginBottom: "6px" }}>🔒</div>
          <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>Enkripsi E2E</div>
        </div>
      </div>

      <p style={{ marginTop: "32px", fontSize: "12px", color: "var(--text-muted)" }}>
        🔒 Semua pesan dienkripsi end-to-end
      </p>
    </div>
  );
}

// ============== CHAT WINDOW ==============
interface Message {
  id: string;
  senderId: string;
  content: string;
  time: string;
  status: "sent" | "delivered" | "read";
  type: "text" | "image" | "file";
}

const DUMMY_MESSAGES: Message[] = []; // Removed dummy messages

function ChatWindow({
  chat,
  currentUser,
  onBack,
}: {
  chat: ChatItem;
  currentUser: User;
  onBack: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const receiverId = chat.id.replace("chat-", "");
  const { callUser } = useCall();

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    // Fetch historical messages
    const fetchMessages = async () => {
      try {
        const res = await fetch(`/api/messages?userId=${currentUser.id}&contactId=${receiverId}`);
        const data = await res.json();
        if (data.success) {
          const formatted = data.data.map((m: any) => ({
            id: m.id,
            senderId: m.senderId === currentUser.id ? "me" : "other",
            content: m.contentEncrypted,
            time: new Date(m.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
            status: m.status,
            type: m.messageType
          }));
          setMessages(formatted);

          // Tandai pesan sebagai "read" (dibaca) saat kita membuka chat ini
          const unreadIds = data.data
            .filter((m: any) => m.senderId !== currentUser.id && m.status !== "read")
            .map((m: any) => m.id);

          if (unreadIds.length > 0) {
            // Update via API
            fetch("/api/messages", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ messageIds: unreadIds, status: "read" })
            }).catch(console.error);

            // Beritahu pengirim via Socket
            const socket = getSocket();
            unreadIds.forEach((id: string) => {
              socket.emit("update-message-status", {
                messageId: id,
                senderId: receiverId, // Asal pengirim
                receiverId: currentUser.id, // Kita
                status: "read"
              });
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch messages", err);
      }
    };
    fetchMessages();

    // Setup Socket.io
    const socket = getSocket();

    // Register current user
    socket.emit("register-user", currentUser.id);

    const handleReceiveMessage = (data: any) => {
      // Only process if the message is from the currently active chat
      if (data.senderId === receiverId) {
        setMessages((prev) => [...prev, {
          id: data.id || Date.now().toString(),
          senderId: "other",
          content: data.content,
          time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
          status: "read",
          type: data.messageType || "text"
        }]);

        // Beritahu pengirim bahwa pesan sudah DIBACA
        if (data.id) {
          socket.emit("update-message-status", {
            messageId: data.id,
            senderId: receiverId,
            receiverId: currentUser.id,
            status: "read"
          });
          fetch("/api/messages", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messageIds: [data.id], status: "read" })
          }).catch(console.error);
        }
      }
    };

    const handleStatusUpdate = (data: any) => {
      // Update status centang jika pengirim merespon status-update
      setMessages(prev => prev.map(m =>
        m.id === data.messageId ? { ...m, status: data.status } : m
      ));
    };

    socket.on("receive-message", handleReceiveMessage);
    socket.on("message-status-updated", handleStatusUpdate);

    return () => {
      socket.off("receive-message", handleReceiveMessage);
      socket.off("message-status-updated", handleStatusUpdate);
    };
  }, [currentUser.id, receiverId]);

  async function sendMessage() {
    if (!inputText.trim()) return;
    const content = inputText.trim();

    // Optimistic UI update
    const tempId = Date.now().toString();
    const newMsg: Message = {
      id: tempId,
      senderId: "me",
      content,
      time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      status: "sent",
      type: "text",
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputText("");

    try {
      // Save to DB
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: currentUser.id,
          receiverId,
          content,
          messageType: "text"
        })
      });
      const data = await res.json();

      if (data.success) {
        // Emit via Socket.io
        const socket = getSocket();
        socket.emit("send-message", {
          id: data.data.id,
          senderId: currentUser.id,
          receiverId,
          content,
          messageType: "text"
        });
      }
    } catch (err) {
      console.error("Failed to send message", err);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Header */}
      <div
        style={{
          padding: "0 16px",
          height: "var(--header-height)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          borderBottom: "1px solid var(--border-color)",
          background: "var(--bg-secondary)",
          flexShrink: 0,
        }}
      >
        {/* Back button (mobile) */}
        <button
          className="btn btn-ghost btn-icon mobile-only"
          onClick={onBack}
          id="btn-back-to-list"
          style={{ marginLeft: "-8px" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Avatar */}
        <div style={{ position: "relative" }}>
          <div
            className="avatar"
            style={{
              width: "40px", height: "40px", fontSize: "15px",
              background: chat.type === "group" ? "linear-gradient(135deg, #8B5CF6, #4F8EF7)" : "var(--gradient-brand)",
            }}
          >
            {chat.type === "group" ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            ) : (
              getInitials(chat.name)
            )}
          </div>
          {chat.isOnline && (
            <div style={{ width: "10px", height: "10px", background: "var(--p2t-success)", borderRadius: "50%", border: "2px solid var(--bg-secondary)", position: "absolute", bottom: "0", right: "0" }} />
          )}
        </div>

        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: "15px", fontWeight: 600 }}>{chat.name}</h3>
          <p style={{ fontSize: "12px", color: chat.isOnline ? "var(--p2t-success)" : "var(--text-muted)" }}>
            {isTyping ? "sedang mengetik..." : chat.isOnline ? "Online" : "Offline"}
          </p>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "4px" }}>
          <button onClick={() => callUser(receiverId, "audio", chat.name)} className="btn btn-icon btn-ghost" title="Voice call" id="btn-voice-call" style={{ color: "var(--p2t-success)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.11-.11a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
          </button>
          <button onClick={() => callUser(receiverId, "video", chat.name)} className="btn btn-icon btn-ghost" title="Video call" id="btn-video-call" style={{ color: "var(--p2t-primary)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 10l4.553-2.069A1 1 0 0 1 21 8.82v6.36a1 1 0 0 1-1.447.894L15 14M3 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            </svg>
          </button>
          <button className="btn btn-icon btn-ghost" title="Info" id="btn-chat-info">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" />
            </svg>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div
        id="messages-container"
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "20px 16px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          background: "var(--bg-primary)",
        }}
      >
        {/* Date divider */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "8px 0" }}>
          <div style={{ flex: 1, height: "1px", background: "var(--border-color)" }} />
          <span style={{ fontSize: "11px", color: "var(--text-muted)", padding: "4px 10px", background: "var(--bg-card)", borderRadius: "99px", border: "1px solid var(--border-color)" }}>
            Hari ini
          </span>
          <div style={{ flex: 1, height: "1px", background: "var(--border-color)" }} />
        </div>

        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: msg.senderId === "me" ? "flex-end" : "flex-start",
              animation: "fadeIn 0.2s ease",
            }}
          >
            <div
              className={`message-bubble ${msg.senderId === "me" ? "sent" : "received"}`}
            >
              {msg.content}
            </div>
            <div
              style={{
                display: "flex", alignItems: "center", gap: "4px",
                marginTop: "3px", fontSize: "11px", color: "var(--text-muted)",
              }}
            >
              <span>{msg.time}</span>
              {msg.senderId === "me" && (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={msg.status === "read" ? "var(--p2t-primary)" : "var(--text-muted)"} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  {msg.status === "sent" && <path d="M20 6 9 17l-5-5" />}
                  {(msg.status === "delivered" || msg.status === "read") && (
                    <><path d="M18 6 7 17l-5-5" /><path d="m22 10-7.5 7.5L13 16" /></>
                  )}
                </svg>
              )}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div style={{ display: "flex", alignItems: "flex-start" }}>
            <div className="message-bubble received" style={{ padding: "10px 14px" }}>
              <div className="typing-indicator">
                <div className="typing-dot" />
                <div className="typing-dot" />
                <div className="typing-dot" />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div
        style={{
          padding: "12px 16px",
          borderTop: "1px solid var(--border-color)",
          background: "var(--bg-secondary)",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          flexShrink: 0,
        }}
      >
        {/* Attach */}
        <button className="btn btn-icon btn-ghost" title="Lampiran" id="btn-attach" style={{ flexShrink: 0 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
          </svg>
        </button>

        {/* Text Input */}
        <div style={{ flex: 1, position: "relative" }}>
          <input
            id="message-input"
            type="text"
            placeholder="Ketik pesan..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            className="input"
            style={{ background: "var(--bg-input)", paddingRight: "44px" }}
          />
          <button
            className="btn btn-icon btn-ghost"
            style={{ position: "absolute", right: "6px", top: "50%", transform: "translateY(-50%)", padding: "6px" }}
            title="Emoji"
            id="btn-emoji"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" x2="9.01" y1="9" y2="9" /><line x1="15" x2="15.01" y1="9" y2="9" />
            </svg>
          </button>
        </div>

        {/* Send / Voice */}
        {inputText.trim() ? (
          <button
            className="btn btn-primary btn-circle"
            onClick={sendMessage}
            id="btn-send"
            style={{ flexShrink: 0, width: "42px", height: "42px", padding: 0 }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m22 2-7 20-4-9-9-4 20-7z" /><path d="M22 2 11 13" />
            </svg>
          </button>
        ) : (
          <button className="btn btn-ghost btn-circle" id="btn-voice-message" style={{ flexShrink: 0, width: "42px", height: "42px", padding: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
