"use client";
import { useEffect, useState, useRef, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";

type Meeting = { _id: string; title: string; status: string; recordingSource: string };

function MeetingRoomInner()  {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [source, setSource] = useState<"mic" | "tab">("mic");
  const [seconds, setSeconds] = useState(0);
  const [transcripts, setTranscripts] = useState<{ speaker: string; text: string; time: string }[]>([]);
  const [notes, setNotes] = useState<any>(null);
  const timerRef = useRef<any>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    fetch(`http://localhost:5001/api/meetings/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(r => r.json()).then(setMeeting);
  }, [id, router]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60); const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const startRecording = async () => {
    try {
      const token = localStorage.getItem("token");
      // 1. Backend se AssemblyAI token lo
      const tokenRes = await fetch("http://localhost:5001/api/transcription/token", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const { token: aaiToken } = await tokenRes.json();
      if (!aaiToken) { alert("Failed to get transcription token. Check backend .env"); return; }
  
      // 2. Mic permission lo
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
  
      // 3. AssemblyAI se connect karo
      const ws = new WebSocket(`wss://streaming.assemblyai.com/v3/ws?sample_rate=16000&token=${aaiToken}`);
      wsRef.current = ws;
  
      ws.onopen = () => {
        setIsRecording(true);
        setSeconds(0);
        timerRef.current = setInterval(() => setSeconds(p => p + 1), 1000);
        setTranscripts([{ speaker: "System", text: "🎙️ Listening... Speak to begin live transcription.", time: "00:00" }]);
  
        // Audio ko 16kHz PCM me convert karke bhejo
        const audioCtx = new AudioContext({ sampleRate: 16000 });
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const processor = audioCtx.createScriptProcessor(4096, 1, 1);
        source.connect(processor);
        processor.connect(audioCtx.destination);
        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN) {
            const input = e.inputBuffer.getChannelData(0);
            const pcm = new Int16Array(input.length);
            for (let i = 0; i < input.length; i++) pcm[i] = Math.max(-1, Math.min(1, input[i])) * 32767;
            ws.send(pcm.buffer);
          }
        };
        (ws as any)._processor = processor;
      };
  
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === "Turn" && data.transcript) {
          setTranscripts(prev => {
            const last = prev[prev.length - 1];
            if (last && last.speaker === "You" && !data.end_of_turn) {
              const updated = [...prev];
              updated[updated.length - 1] = { speaker: "You", text: data.transcript, time: formatTime(seconds) };
              return updated;
            }
            return [...prev, { speaker: "You", text: data.transcript, time: formatTime(seconds) }];
          });
        }
      };
  
      ws.onerror = () => alert("Transcription connection failed. Backend restart kiya?");
    } catch (err) {
      console.error(err);
      alert("Mic Permission is needed. Click allow to continue.");
    }
  };

  const stopRecording = () => {
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    if (wsRef.current) { wsRef.current.send(JSON.stringify({ type: "Terminate" })); wsRef.current.close(); }
    if (audioContextRef.current) audioContextRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    setNotes({ summary: "Notes will appear here after AI integration.", keyPoints: [], decisions: [], actionItems: [], openQuestions: [] });
  };
  if (!meeting) return <p style={{ padding: 40 }}>Loading meeting...</p>;

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", color: "#0f172a", padding: 24, fontFamily: "sans-serif" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <button onClick={() => router.push("/dashboard")} style={{ background: "none", border: "none", cursor: "pointer", color: "#64748b" }}>← Back to Dashboard</button>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 12 }}>
          <div>
            <h1 style={{ fontSize: 26, margin: 0 }}>{meeting.title}</h1>
            <p style={{ color: "#64748b", margin: "4px 0" }}>Meeting ID: {id.slice(0, 8)}... • Status: {isRecording ? "🔴 Recording" : meeting.status}</p>
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>⏱️ {formatTime(seconds)}</div>
        </div>

        {/* Controls */}
        <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, marginTop: 20, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <span>Source:</span>
          <button onClick={() => setSource("mic")} disabled={isRecording} style={{ padding: "8px 16px", borderRadius: 20, border: "1px solid #cbd5e1", background: source === "mic" ? "#0f172a" : "white", color: source === "mic" ? "white" : "#0f172a", cursor: "pointer" }}>🎙️ Microphone</button>
          <button onClick={() => setSource("tab")} disabled={isRecording} style={{ padding: "8px 16px", borderRadius: 20, border: "1px solid #cbd5e1", background: source === "tab" ? "#0f172a" : "white", color: source === "tab" ? "white" : "#0f172a", cursor: "pointer" }}>🖥️ Browser Tab</button>
          <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
            {!isRecording ? (
              <button onClick={startRecording} style={{ padding: "10px 24px", background: "#dc2626", color: "white", border: "none", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}>● Start Recording</button>
            ) : (
              <button onClick={stopRecording} style={{ padding: "10px 24px", background: "#0f172a", color: "white", border: "none", borderRadius: 10, fontWeight: 700, cursor: "pointer" }}>■ Stop & Generate Notes</button>
            )}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 }}>
          {/* Transcript */}
          <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, minHeight: 400 }}>
            <h3>📝 Live Transcript</h3>
            {transcripts.length === 0 ? <p style={{ color: "#94a3b8" }}>Transcript will appear here when you start recording...</p> : transcripts.map((t, i) => (
              <div key={i} style={{ marginTop: 12, paddingBottom: 12, borderBottom: "1px solid #f1f5f9" }}>
                <span style={{ fontSize: 12, color: "#64748b" }}>{t.speaker} • {t.time}</span>
                <p style={{ margin: "4px 0" }}>{t.text}</p>
              </div>
            ))}
          </div>
          {/* Notes */}
          <div style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, minHeight: 400 }}>
            <h3>🤖 AI Meeting Notes</h3>
            {!notes ? <p style={{ color: "#94a3b8" }}>Stop recording to generate AI notes...</p> : <p>{notes.summary}</p>}
            {notes && (
              <div style={{ marginTop: 16 }}>
                <button style={{ padding: "10px 18px", background: "#2563eb", color: "white", border: "none", borderRadius: 8, cursor: "pointer" }}>🔗 Share Notes (Next Step)</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export default function MeetingRoom() {
    return (
      <Suspense fallback={<p style={{ padding: 40 }}>Loading meeting...</p>}>
        <MeetingRoomInner />
      </Suspense>
    );
  }
