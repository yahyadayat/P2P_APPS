"use client";

import { useEffect, useState } from "react";

interface Stats {
  totalUsers: number;
  totalMessages: number;
  totalFiles: number;
  totalVoiceCalls: number;
  totalVideoCalls: number;
  totalVoiceMeetings: number;
  totalVideoMeetings: number;
  totalGroups: number;
  totalGroupMessages: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/stats");
        const json = await res.json();
        if (json.success) {
          setStats(json.data);
        }
      } catch (error) {
        console.error("Gagal mengambil stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Memuat data...</div>;
  if (!stats) return <div>Gagal memuat data.</div>;

  const statCards = [
    { label: "Total Pengguna", value: stats.totalUsers },
    { label: "Total Pesan", value: stats.totalMessages },
    { label: "Total File", value: stats.totalFiles },
    { label: "Total Voice Call", value: stats.totalVoiceCalls },
    { label: "Total Video Call", value: stats.totalVideoCalls },
    { label: "Total Voice Meeting", value: stats.totalVoiceMeetings },
    { label: "Total Video Meeting", value: stats.totalVideoMeetings },
    { label: "Total Grup", value: stats.totalGroups },
    { label: "Pesan Grup", value: stats.totalGroupMessages },
  ];

  return (
    <div>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px", color: "var(--text-primary)" }}>Dashboard</h1>
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "20px" }}>
        {statCards.map((card, idx) => (
          <div key={idx} style={{ backgroundColor: "var(--bg-card)", padding: "20px", borderRadius: "10px", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "14px", color: "var(--text-muted)", marginBottom: "10px" }}>{card.label}</h3>
            <p style={{ fontSize: "28px", fontWeight: "bold", color: "var(--p2t-primary)" }}>{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
