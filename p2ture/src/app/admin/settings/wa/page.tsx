"use client";

import { useEffect, useState } from "react";

export default function WaSettings() {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testPhone, setTestPhone] = useState("");
  const [testMessage, setTestMessage] = useState("");
  const [testResult, setTestResult] = useState<any>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/admin/settings/wa");
        const json = await res.json();
        if (json.success) setToken(json.token);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await fetch("/api/admin/settings/wa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token })
      });
      const json = await res.json();
      if (json.success) {
        alert(json.message);
      } else {
        alert(json.error);
      }
    } catch (error) {
      console.error(error);
      alert("Gagal menyimpan token");
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!testPhone || !testMessage) {
      alert("Nomor WA dan pesan harus diisi!");
      return;
    }
    
    try {
      setTestResult({ status: "loading..." });
      const res = await fetch("/api/admin/settings/wa/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: testPhone, message: testMessage })
      });
      const json = await res.json();
      setTestResult(json);
    } catch (error) {
      console.error(error);
      setTestResult({ success: false, error: "Gagal mengirim request test" });
    }
  };

  if (loading) return <div>Memuat...</div>;

  return (
    <div>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "20px", color: "var(--text-primary)" }}>Pengaturan WhatsApp Gateway</h1>
      
      <div style={{ backgroundColor: "var(--bg-card)", padding: "20px", borderRadius: "10px", border: "1px solid var(--border-color)", marginBottom: "30px", maxWidth: "600px" }}>
        <h2 style={{ fontSize: "18px", marginBottom: "15px", color: "var(--text-primary)" }}>Token API</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <label style={{ fontSize: "14px", color: "var(--text-secondary)" }}>Token MaudyNetwork</label>
          <input 
            type="text" 
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="input"
            style={{ padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
            placeholder="Masukkan token..."
          />
          <button 
            onClick={handleSave} 
            disabled={saving}
            className="btn btn-primary" 
            style={{ padding: "10px", borderRadius: "6px", alignSelf: "flex-start", marginTop: "10px" }}
          >
            {saving ? "Menyimpan..." : "Simpan Pengaturan"}
          </button>
        </div>
      </div>

      <div style={{ backgroundColor: "var(--bg-card)", padding: "20px", borderRadius: "10px", border: "1px solid var(--border-color)", maxWidth: "600px" }}>
        <h2 style={{ fontSize: "18px", marginBottom: "15px", color: "var(--text-primary)" }}>Test Kirim WA</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div>
            <label style={{ display: "block", fontSize: "14px", color: "var(--text-secondary)", marginBottom: "5px" }}>Nomor Tujuan (Gunakan kode negara, misal: 628...)</label>
            <input 
              type="text" 
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              className="input"
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              placeholder="628123456789"
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "14px", color: "var(--text-secondary)", marginBottom: "5px" }}>Pesan Test</label>
            <textarea 
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
              className="input"
              rows={3}
              style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--border-color)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              placeholder="Pesan test gateway..."
            />
          </div>
          <button 
            onClick={handleTest} 
            className="btn btn-secondary" 
            style={{ padding: "10px", borderRadius: "6px", alignSelf: "flex-start" }}
          >
            Kirim Test Message
          </button>

          {testResult && (
            <div style={{ marginTop: "15px", padding: "15px", backgroundColor: "var(--bg-secondary)", borderRadius: "8px", fontSize: "13px" }}>
              <pre style={{ whiteSpace: "pre-wrap", margin: 0, color: testResult.success ? "#10B981" : "#EF4444" }}>
                {JSON.stringify(testResult, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
