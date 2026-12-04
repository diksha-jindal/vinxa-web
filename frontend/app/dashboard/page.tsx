"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = { name: string; email: string };
type Meeting = {
  _id: string;
  title: string;
  status: string;
  recordingSource: string;
  createdAt: string;
};

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");
    if (!token) { router.push("/login"); return; }
    if (savedUser) setUser(JSON.parse(savedUser));
    fetch("http://localhost:5001/api/meetings", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setMeetings(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [router]);

  const createMeeting = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:5001/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: title || "Untitled Meeting", recordingSource: "mic" }),
    });
    const data = await res.json();
    if (data._id) router.push(`/meeting/${data._id}`);
    else alert(data.message || "Failed to create meeting");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (!user) return <p style={{ padding: 40, color: "white", background: "#0a0f1e", minHeight: "100vh" }}>Loading...</p>;

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", color: "white", fontFamily: "sans-serif", padding: 32 }}>
      {/* Header */}
      <div style={{ maxWidth: 1000, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>VINXA<span style={{ color: "#22d3ee" }}>_WEB</span></h1>
        <button onClick={handleLogout} style={{ padding: "8px 16px", background: "#1e293b", color: "white", border: "1px solid #334155", borderRadius: 8, cursor: "pointer" }}>Logout</button>
      </div>

      <div style={{ maxWidth: 1000, margin: "32px auto" }}>
        <p style={{ color: "#94a3b8", fontSize: 13, letterSpacing: 1 }}>AI-POWERED MEETING ASSISTANT</p>
        <h2 style={{ fontSize: 32, margin: "8px 0" }}>Welcome back, {user.name} 👋</h2>
        <p style={{ color: "#94a3b8" }}>{user.email} • {meetings.length} meetings</p>

        {/* Create Meeting Card */}
        <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 16, padding: 24, marginTop: 24 }}>
          <h3 style={{ fontSize: 18 }}>🎙️ Start New Meeting</h3>
          <p style={{ color: "#94a3b8", fontSize: 14, marginTop: 4 }}>Record, transcribe live, and get AI notes automatically.</p>
          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            <input
              placeholder="Meeting title - e.g. Team Sync"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={{ flex: 1, padding: 12, background: "#0a0f1e", border: "1px solid #334155", borderRadius: 10, color: "white", outline: "none" }}
            />
            <button onClick={createMeeting} style={{ padding: "12px 24px", background: "#22d3ee", color: "#0a0f1e", fontWeight: 700, border: "none", borderRadius: 10, cursor: "pointer" }}>
              + New Meeting
            </button>
          </div>
        </div>

        {/* Recent Meetings */}
        <h3 style={{ marginTop: 32, fontSize: 18 }}>Recent Meetings</h3>
        {loading ? <p style={{ color: "#94a3b8", marginTop: 12 }}>Loading meetings...</p> : meetings.length === 0 ? (
          <p style={{ color: "#94a3b8", marginTop: 12, background: "#111827", padding: 20, borderRadius: 12 }}>No meetings yet. Create your first meeting above.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            {meetings.map((m) => (
              <div key={m._id} onClick={() => router.push(`/meeting/${m._id}`)} style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: 12, padding: 16, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{m.title}</div>
                  <div style={{ color: "#94a3b8", fontSize: 13, marginTop: 4 }}>{new Date(m.createdAt).toLocaleString()} • {m.recordingSource}</div>
                </div>
                <span style={{ fontSize: 12, padding: "4px 10px", borderRadius: 20, background: m.status === "completed" ? "#14532d" : "#1e293b", color: m.status === "completed" ? "#86efac" : "#cbd5e1" }}>{m.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}