import { useState, useEffect, useRef, useCallback } from "react";

const NAVY = "#0f1f3d";
const NAVY2 = "#162847";
const NAVY3 = "#1e3560";
const ACCENT = "#2563eb";
const ACCENT_LIGHT = "#eff4ff";
const BORDER = "#e2e8f0";
const TEXT = "#0f172a";
const MUTED = "#64748b";
const SUCCESS = "#16a34a";
const SUCCESS_BG = "#f0fdf4";
const WARNING = "#b45309";
const WARNING_BG = "#fffbeb";
const DANGER = "#dc2626";
const DANGER_BG = "#fef2f2";

const STAFF = [
  { id: 1, name: "Vikram Anand", role: "Senior Engineer", dept: "Engineering", emp: "EMP-1042", avatar: "VA", color: ACCENT },
  { id: 2, name: "Meera Pillai", role: "Product Designer", dept: "Design", emp: "EMP-1055", avatar: "MP", color: "#7c3aed" },
  { id: 3, name: "Suresh Reddy", role: "Engineering Manager", dept: "Engineering", emp: "EMP-1018", avatar: "SR", color: "#0891b2" },
  { id: 4, name: "Divya Krishnan", role: "Data Scientist", dept: "Analytics", emp: "EMP-1061", avatar: "DK", color: "#059669" },
  { id: 5, name: "Aditya Bose", role: "DevOps Engineer", dept: "Infrastructure", emp: "EMP-1037", avatar: "AB", color: "#d97706" },
  { id: 6, name: "Lakshmi Nair", role: "QA Lead", dept: "Quality", emp: "EMP-1049", avatar: "LN", color: "#db2777" },
];

const fmt = (d) => d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
const fmtShort = (d) => d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
const fmtDate = (d) => d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

function Avatar({ initials, color, size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: color + "18", border: `1.5px solid ${color}40`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.33, fontWeight: 600, color, flexShrink: 0,
      fontFamily: "'IBM Plex Sans', sans-serif",
    }}>{initials}</div>
  );
}

function StatusBadge({ status, time }) {
  const cfg = {
    present: { bg: SUCCESS_BG, color: SUCCESS, label: "Present" },
    late:    { bg: WARNING_BG, color: WARNING, label: "Late" },
    absent:  { bg: DANGER_BG, color: DANGER,  label: "Absent" },
  }[status];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{
        background: cfg.bg, color: cfg.color,
        fontSize: 11, fontWeight: 600, padding: "2px 8px",
        borderRadius: 4, letterSpacing: 0.3,
        fontFamily: "'IBM Plex Sans', sans-serif",
      }}>{cfg.label}</span>
      {time && <span style={{ fontSize: 12, color: MUTED, fontFamily: "'IBM Plex Mono', monospace" }}>{time}</span>}
    </div>
  );
}

function ScannerPanel({ scanning, detected, onScan, lastPerson }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const scanY = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const W = canvas.width = canvas.offsetWidth * window.devicePixelRatio || 400;
    const H = canvas.height = 220 * (window.devicePixelRatio || 1);
    const ctx = canvas.getContext("2d");
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
    const w = W / (window.devicePixelRatio || 1);
    const h = H / (window.devicePixelRatio || 1);

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);

      // Background
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, w, h);

      // Subtle grid
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 0.5;
      for (let x = 0; x <= w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y <= h; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      const cx = w / 2, cy = h / 2;
      const faceColor = detected ? SUCCESS : scanning ? ACCENT : "#94a3b8";

      // Face outline
      ctx.save();
      ctx.strokeStyle = faceColor;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = detected ? 1 : scanning ? 0.7 + Math.sin(t * 0.004) * 0.3 : 0.4;
      ctx.beginPath(); ctx.ellipse(cx, cy - 5, 44, 56, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx - 16, cy - 18, 10, 7, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx + 16, cy - 18, 10, 7, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy + 4, 6, 4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy + 22, 15, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.restore();

      // Corner brackets
      const bx = cx - 52, by = cy - 64, bw = 104, bh = 120;
      const bl = 14;
      ctx.strokeStyle = faceColor;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 1;
      const corners = [
        [[bx, by + bl], [bx, by], [bx + bl, by]],
        [[bx + bw - bl, by], [bx + bw, by], [bx + bw, by + bl]],
        [[bx, by + bh - bl], [bx, by + bh], [bx + bl, by + bh]],
        [[bx + bw - bl, by + bh], [bx + bw, by + bh], [bx + bw, by + bh - bl]],
      ];
      corners.forEach(pts => {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        ctx.lineTo(pts[1][0], pts[1][1]);
        ctx.lineTo(pts[2][0], pts[2][1]);
        ctx.stroke();
      });

      // Scan line
      if (scanning && !detected) {
        scanY.current = (scanY.current + 1.2) % bh;
        const sy = by + scanY.current;
        const g = ctx.createLinearGradient(bx, sy - 8, bx, sy + 8);
        g.addColorStop(0, "transparent");
        g.addColorStop(0.5, ACCENT + "60");
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(bx, sy - 8, bw, 16);
        ctx.strokeStyle = ACCENT + "80";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(bx, sy); ctx.lineTo(bx + bw, sy); ctx.stroke();
      }

      if (detected) {
        ctx.fillStyle = SUCCESS + "08";
        ctx.fillRect(bx, by, bw, bh);
      }

      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [scanning, detected]);

  return (
    <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8, overflow: "hidden" }}>
      {/* Header */}
      <div style={{
        background: NAVY, padding: "12px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 8, height: 8, borderRadius: "50%",
            background: scanning ? "#fbbf24" : detected ? "#4ade80" : "#4ade80",
            boxShadow: scanning ? "0 0 6px #fbbf24" : "0 0 6px #4ade80",
          }} />
          <span style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 500, letterSpacing: 0.5, fontFamily: "'IBM Plex Sans', sans-serif" }}>
            FACIAL RECOGNITION — LIVE FEED
          </span>
        </div>
        <span style={{ color: "#64748b", fontSize: 11, fontFamily: "'IBM Plex Mono', monospace" }}>
          CAM-01 · LOBBY
        </span>
      </div>

      {/* Canvas */}
      <div style={{ position: "relative", cursor: scanning ? "default" : "pointer" }} onClick={!scanning ? onScan : undefined}>
        <canvas ref={canvasRef} style={{ width: "100%", height: 220, display: "block" }} />
        {!scanning && (
          <div style={{
            position: "absolute", inset: 0, display: "flex", alignItems: "flex-end",
            justifyContent: "center", paddingBottom: 16,
          }}>
            <button style={{
              background: ACCENT, color: "#fff", border: "none", borderRadius: 6,
              padding: "8px 24px", fontSize: 13, fontWeight: 600, cursor: "pointer",
              fontFamily: "'IBM Plex Sans', sans-serif", letterSpacing: 0.3,
            }}>
              Scan Now
            </button>
          </div>
        )}
      </div>

      {/* Status bar */}
      <div style={{
        borderTop: `1px solid ${BORDER}`, padding: "10px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "#f8fafc",
      }}>
        <span style={{ fontSize: 12, color: MUTED, fontFamily: "'IBM Plex Mono', monospace" }}>
          {scanning ? (detected ? "▶ Identity confirmed" : "▶ Analyzing biometrics...") : "▶ Ready to scan"}
        </span>
        <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: "'IBM Plex Mono', monospace" }}>
          {STAFF.length} profiles enrolled
        </span>
      </div>

      {/* Confirmation box */}
      {lastPerson && (
        <div style={{
          borderTop: `1px solid ${BORDER}`, padding: "12px 20px",
          background: SUCCESS_BG, display: "flex", alignItems: "center", gap: 12,
        }}>
          <Avatar initials={lastPerson.avatar} color={lastPerson.color} size={40} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14, color: TEXT, fontFamily: "'IBM Plex Sans', sans-serif" }}>{lastPerson.name}</div>
            <div style={{ fontSize: 12, color: MUTED, fontFamily: "'IBM Plex Sans', sans-serif" }}>{lastPerson.dept} · {lastPerson.role}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: SUCCESS, fontWeight: 600 }}>✓ VERIFIED</div>
            <div style={{ fontSize: 11, color: MUTED, fontFamily: "'IBM Plex Mono', monospace" }}>{fmtShort(new Date())}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("scanner");
  const [scanning, setScanning] = useState(false);
  const [detected, setDetected] = useState(false);
  const [records, setRecords] = useState([]);
  const [lastPerson, setLastPerson] = useState(null);
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const handleScan = useCallback(() => {
    if (scanning) return;
    setScanning(true);
    setDetected(false);
    setLastPerson(null);

    const delay = 1600 + Math.random() * 900;
    setTimeout(() => {
      const available = STAFF.filter(f => !records.some(r => r.id === f.id));
      if (!available.length) { setScanning(false); return; }
      const person = available[Math.floor(Math.random() * available.length)];
      setDetected(true);
      setTimeout(() => {
        const now = new Date();
        const isLate = now.getHours() >= 10;
        const rec = { ...person, time: fmtShort(now), timestamp: now, late: isLate };
        setRecords(prev => [rec, ...prev]);
        setLastPerson(rec);
        setScanning(false);
        setDetected(false);
      }, 900);
    }, delay);
  }, [scanning, records]);

  const present = records.length;
  const late = records.filter(r => r.late).length;
  const absent = STAFF.length - present;
  const onTime = present - late;

  const TABS = ["scanner", "log", "roster"];

  return (
    <div style={{ fontFamily: "'IBM Plex Sans', sans-serif", background: "#f1f5f9", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
      `}</style>

      {/* Top bar */}
      <div style={{ background: NAVY, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 52 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 28, height: 28, background: ACCENT, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="6" r="3" stroke="white" strokeWidth="1.5"/>
              <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <div style={{ color: "#f1f5f9", fontSize: 14, fontWeight: 600, letterSpacing: -0.2 }}>FaceAttend</div>
            <div style={{ color: "#64748b", fontSize: 10, letterSpacing: 0.5 }}>ATTENDANCE MANAGEMENT SYSTEM</div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ color: "#f1f5f9", fontSize: 18, fontWeight: 500, fontFamily: "'IBM Plex Mono', monospace", letterSpacing: 1 }}>
            {fmt(clock)}
          </div>
          <div style={{ color: "#64748b", fontSize: 10 }}>{fmtDate(clock)}</div>
        </div>
      </div>

      <div style={{ padding: "20px 24px", maxWidth: 820, margin: "0 auto" }}>

        {/* KPI row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
          {[
            { label: "Total Staff", val: STAFF.length, sub: "Enrolled profiles", color: NAVY },
            { label: "Present", val: present, sub: `${Math.round(present / STAFF.length * 100) || 0}% attendance`, color: SUCCESS },
            { label: "On Time", val: onTime, sub: "Before 10:00 AM", color: ACCENT },
            { label: "Absent", val: absent, sub: "Not yet scanned", color: DANGER },
          ].map(k => (
            <div key={k.label} style={{
              background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8,
              padding: "14px 16px", borderTop: `3px solid ${k.color}`,
            }}>
              <div style={{ fontSize: 11, color: MUTED, fontWeight: 500, letterSpacing: 0.3, marginBottom: 6 }}>{k.label.toUpperCase()}</div>
              <div style={{ fontSize: 26, fontWeight: 600, color: k.color, fontFamily: "'IBM Plex Mono', monospace", lineHeight: 1 }}>{k.val}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, marginBottom: 16, background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8, padding: 4 }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, border: "none", cursor: "pointer", padding: "8px 0", borderRadius: 6,
              fontSize: 13, fontWeight: tab === t ? 600 : 400,
              background: tab === t ? NAVY : "transparent",
              color: tab === t ? "#f1f5f9" : MUTED,
              textTransform: "capitalize", fontFamily: "'IBM Plex Sans', sans-serif",
              transition: "all 0.15s",
            }}>{t === "log" ? "Activity Log" : t === "roster" ? "Staff Roster" : "Scanner"}</button>
          ))}
        </div>

        {/* Scanner */}
        {tab === "scanner" && (
          <ScannerPanel scanning={scanning} detected={detected} onScan={handleScan} lastPerson={lastPerson} />
        )}

        {/* Activity Log */}
        {tab === "log" && (
          <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8, overflow: "hidden" }}>
            <div style={{ background: NAVY, padding: "12px 20px" }}>
              <span style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 500, letterSpacing: 0.5 }}>ACTIVITY LOG — TODAY</span>
            </div>
            {records.length === 0 ? (
              <div style={{ padding: "48px 20px", textAlign: "center", color: MUTED }}>
                <div style={{ fontSize: 32, marginBottom: 10, opacity: 0.3 }}>◎</div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>No records yet</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Use the Scanner tab to mark attendance</div>
              </div>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: `1px solid ${BORDER}` }}>
                    {["Employee", "Department", "Time In", "Status"].map(h => (
                      <th key={h} style={{ padding: "10px 20px", textAlign: "left", fontSize: 11, fontWeight: 600, color: MUTED, letterSpacing: 0.4 }}>{h.toUpperCase()}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((r, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${BORDER}`, transition: "background 0.1s" }}>
                      <td style={{ padding: "12px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Avatar initials={r.avatar} color={r.color} size={32} />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 500, color: TEXT }}>{r.name}</div>
                            <div style={{ fontSize: 11, color: MUTED }}>{r.emp}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "12px 20px", fontSize: 13, color: MUTED }}>{r.dept}</td>
                      <td style={{ padding: "12px 20px", fontSize: 12, color: TEXT, fontFamily: "'IBM Plex Mono', monospace" }}>{r.time}</td>
                      <td style={{ padding: "12px 20px" }}>
                        <StatusBadge status={r.late ? "late" : "present"} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Roster */}
        {tab === "roster" && (
          <div style={{ background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 8, overflow: "hidden" }}>
            <div style={{ background: NAVY, padding: "12px 20px" }}>
              <span style={{ color: "#e2e8f0", fontSize: 12, fontWeight: 500, letterSpacing: 0.5 }}>STAFF ROSTER — {STAFF.length} EMPLOYEES</span>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: `1px solid ${BORDER}` }}>
                  {["Employee", "Role", "Department", "Status"].map(h => (
                    <th key={h} style={{ padding: "10px 20px", textAlign: "left", fontSize: 11, fontWeight: 600, color: MUTED, letterSpacing: 0.4 }}>{h.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {STAFF.map((f, i) => {
                  const rec = records.find(r => r.id === f.id);
                  return (
                    <tr key={i} style={{ borderBottom: `1px solid ${BORDER}` }}>
                      <td style={{ padding: "12px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Avatar initials={f.avatar} color={f.color} size={32} />
                          <div>
                            <div style={{ fontSize: 13, fontWeight: 500, color: TEXT }}>{f.name}</div>
                            <div style={{ fontSize: 11, color: MUTED }}>{f.emp}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "12px 20px", fontSize: 13, color: MUTED }}>{f.role}</td>
                      <td style={{ padding: "12px 20px", fontSize: 13, color: MUTED }}>{f.dept}</td>
                      <td style={{ padding: "12px 20px" }}>
                        <StatusBadge status={rec ? (rec.late ? "late" : "present") : "absent"} time={rec?.time} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: "'IBM Plex Mono', monospace" }}>
            FaceAttend v2.1 · Biometric Security Suite
          </span>
          <span style={{ fontSize: 11, color: "#94a3b8" }}>
            {present}/{STAFF.length} employees present today
          </span>
        </div>
      </div>
    </div>
  );
}
