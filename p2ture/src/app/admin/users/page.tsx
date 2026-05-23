"use client";

import { useEffect, useState } from "react";

interface User {
  id: string;
  displayName: string;
  username: string;
  email: string;
  phoneNumber: string;
  role: string;
  isSuspended: boolean;
  createdAt: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ displayName: "", email: "", phoneNumber: "" });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(search)}`);
      const json = await res.json();
      if (json.success) {
        setUsers(json.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const handleAction = async (userId: string, action: "suspend" | "activate" | "delete") => {
    if (action === "delete" && !confirm("Yakin ingin menghapus pengguna ini?")) return;
    
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action })
      });
      const json = await res.json();
      if (json.success) {
        alert(json.message);
        fetchUsers();
      } else {
        alert(json.error);
      }
    } catch (error) {
      console.error(error);
      alert("Gagal melakukan aksi");
    }
  };

  const handleEditClick = (u: User) => {
    setEditingUser(u);
    setEditForm({ displayName: u.displayName, email: u.email, phoneNumber: u.phoneNumber || "" });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: editingUser.id, action: "edit", data: editForm })
      });
      const json = await res.json();
      if (json.success) {
        alert(json.message);
        setEditingUser(null);
        fetchUsers();
      } else {
        alert(json.error);
      }
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan perubahan");
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px", color: "var(--text-primary)" }}>Kelola Pengguna</h1>
      
      <div style={{ marginBottom: "20px" }}>
        <input 
          type="text" 
          placeholder="Cari pengguna (nama, email, username)..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input"
          style={{ width: "100%", maxWidth: "400px", padding: "10px", borderRadius: "8px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)" }}
        />
      </div>

      <div style={{ overflowX: "auto", backgroundColor: "var(--bg-card)", borderRadius: "10px", border: "1px solid var(--border-color)" }}>
        {loading ? (
          <div style={{ padding: "20px", textAlign: "center" }}>Memuat data...</div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "var(--bg-secondary)", borderBottom: "1px solid var(--border-color)", textAlign: "left" }}>
                <th style={{ padding: "15px" }}>Nama</th>
                <th style={{ padding: "15px" }}>Username</th>
                <th style={{ padding: "15px" }}>Email / No WA</th>
                <th style={{ padding: "15px" }}>Status</th>
                <th style={{ padding: "15px" }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                  <td style={{ padding: "15px" }}>{u.displayName}</td>
                  <td style={{ padding: "15px" }}>@{u.username}</td>
                  <td style={{ padding: "15px" }}>
                    <div>{u.email}</div>
                    <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{u.phoneNumber || "-"}</div>
                  </td>
                  <td style={{ padding: "15px" }}>
                    {u.isSuspended ? (
                      <span style={{ padding: "4px 8px", backgroundColor: "rgba(239,68,68,0.2)", color: "#EF4444", borderRadius: "4px", fontSize: "12px" }}>Suspended</span>
                    ) : (
                      <span style={{ padding: "4px 8px", backgroundColor: "rgba(16,185,129,0.2)", color: "#10B981", borderRadius: "4px", fontSize: "12px" }}>Aktif</span>
                    )}
                  </td>
                  <td style={{ padding: "15px" }}>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button onClick={() => handleEditClick(u)} className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: "12px", border: "1px solid #3B82F6", color: "#3B82F6" }}>Edit</button>
                      {u.isSuspended ? (
                        <button onClick={() => handleAction(u.id, "activate")} className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: "12px", border: "1px solid #10B981", color: "#10B981" }}>Aktifkan</button>
                      ) : (
                        <button onClick={() => handleAction(u.id, "suspend")} className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: "12px", border: "1px solid #F59E0B", color: "#F59E0B" }}>Suspend</button>
                      )}
                      <button onClick={() => handleAction(u.id, "delete")} className="btn btn-ghost" style={{ padding: "6px 12px", fontSize: "12px", border: "1px solid #EF4444", color: "#EF4444" }}>Hapus</button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: "20px", textAlign: "center", color: "var(--text-muted)" }}>Tidak ada pengguna ditemukan</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {editingUser && (
        <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", backgroundColor: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000 }}>
          <div style={{ backgroundColor: "var(--bg-secondary)", padding: "24px", borderRadius: "8px", width: "100%", maxWidth: "400px" }}>
            <h2 style={{ fontSize: "20px", marginBottom: "16px", color: "var(--text-primary)" }}>Edit Pengguna</h2>
            <form onSubmit={handleEditSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <label style={{ display: "block", marginBottom: "4px", fontSize: "14px", color: "var(--text-secondary)" }}>Nama Tampilan</label>
                <input 
                  type="text" 
                  value={editForm.displayName} 
                  onChange={(e) => setEditForm({...editForm, displayName: e.target.value})} 
                  className="input"
                  style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)" }} 
                  required 
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "4px", fontSize: "14px", color: "var(--text-secondary)" }}>Email</label>
                <input 
                  type="email" 
                  value={editForm.email} 
                  onChange={(e) => setEditForm({...editForm, email: e.target.value})} 
                  className="input"
                  style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)" }} 
                  required 
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "4px", fontSize: "14px", color: "var(--text-secondary)" }}>No WhatsApp</label>
                <input 
                  type="text" 
                  value={editForm.phoneNumber} 
                  onChange={(e) => setEditForm({...editForm, phoneNumber: e.target.value})} 
                  className="input"
                  style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)" }} 
                />
              </div>
              <div style={{ display: "flex", gap: "12px", marginTop: "16px", justifyContent: "flex-end" }}>
                <button type="button" onClick={() => setEditingUser(null)} className="btn btn-ghost" style={{ padding: "8px 16px" }}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{ padding: "8px 16px" }}>Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
