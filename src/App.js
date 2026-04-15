import React, { useState, useEffect } from "react";

// --- CONFIG & CONSTANTS ---
const COLORS = ["#818cf8", "#f472b6", "#34d399", "#fbbf24", "#60a5fa", "#a78bfa"];
const STATUS = { PENDING: 0, IN_PROGRESS: 1, COMPLETED: 2 };
const RANKS = ["Novice", "Squire", "Knight", "Warrior", "Champion", "Grandmaster", "Legend"];
const toKey = (date) => date.toISOString().split("T")[0];
const todayKey = toKey(new Date());

const calcStreak = (completions = {}) => {
  let streak = 0; let d = new Date();
  const isDone = (k) => completions[k] === STATUS.COMPLETED;
  if (!isDone(toKey(d))) d.setDate(d.getDate() - 1);
  while (isDone(toKey(d))) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
};

// --- AUTH MODULE ---
function AuthPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const handleSubmit = (e) => { e.preventDefault(); onLogin(email.split('@')[0]); };
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100vh", background: "#020617", fontFamily: "sans-serif" }}>
      <div style={{ background: "#1e293b", padding: "40px", borderRadius: "32px", width: "350px", textAlign: "center", border: "1px solid #334155", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
        <div style={{ fontSize: "60px" }}>🛡️</div>
        <h2 style={{ color: "#fff", fontWeight: "900", letterSpacing: "1px" }}>HABIT HERO</h2>
        <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "20px" }}>Enter the realm of consistency.</p>
        <form onSubmit={handleSubmit}>
          <input type="email" placeholder="Hero Email" required value={email} onChange={(e) => setEmail(e.target.value)} 
            style={{ width: "90%", padding: "15px", borderRadius: "12px", border: "1px solid #334155", background: "#0f172a", color: "#fff", marginBottom: "15px", outline: "none" }} />
          <button style={{ width: "100%", padding: "15px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #6366f1, #a855f7)", color: "#fff", fontWeight: "800", cursor: "pointer" }}>START ADVENTURE</button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [habits, setHabits] = useState([]);
  const [activeTab, setActiveTab] = useState("today");
  const [loaded, setLoaded] = useState(false);
  const [bossHp, setBossHp] = useState(100);

  useEffect(() => {
    const savedUser = localStorage.getItem("current_user");
    if (savedUser) setUser(savedUser);
    const savedHabits = localStorage.getItem("habits_legend_v1");
    if (savedHabits) setHabits(JSON.parse(savedHabits));
    setLoaded(true);
  }, []);

  const save = (updated) => { setHabits(updated); localStorage.setItem("habits_legend_v1", JSON.stringify(updated)); };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("current_user");
  };

  const cycleStatus = (id) => {
    const updated = habits.map(h => {
      if (h.id !== id) return h;
      const c = h.completions || {};
      const next = ( (c[todayKey] || 0) + 1 ) % 3;
      const newC = { ...c };
      if (next === 0) delete newC[todayKey]; else newC[todayKey] = next;
      if (next === 2) setBossHp(prev => Math.max(0, prev - 10)); 
      return { ...h, completions: newC };
    });
    save(updated);
  };

  if (!loaded) return null;
  if (!user) return <AuthPage onLogin={(n) => { setUser(n); localStorage.setItem("current_user", n); }} />;

const xp = (habits || []).reduce((acc, h) => {
    // This safety check prevents the "undefined" error you saw
    const history = (h && h.completions) ? Object.values(h.completions) : [];
    const inProgressXp = history.filter(s => s === 1).length * 5;
    const completedXp = history.filter(s => s === 2).length * 25;
    return acc + inProgressXp + completedXp;
  }, 0);

  return (
    <div style={{ fontFamily: "Inter, sans-serif", background: "#020617", minHeight: "100vh", color: "#f8fafc", paddingBottom: "80px" }}>
      
      {/* NEW HEADER WITH LOGOUT */}
      <header style={{ background: "#0f172a", padding: "15px 20px", borderBottom: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ padding: "5px 10px", background: "#6366f1", borderRadius: "8px", fontWeight: "900", fontSize: "12px" }}>H</div>
          <span style={{ fontWeight: "800", fontSize: "14px", letterSpacing: "1px" }}>{user.toUpperCase()}</span>
        </div>
        <button onClick={handleLogout} style={{ background: "rgba(239, 68, 68, 0.1)", border: "1px solid #ef4444", color: "#ef4444", padding: "6px 12px", borderRadius: "8px", fontSize: "10px", fontWeight: "900", cursor: "pointer", transition: "0.2s" }}>
          LOGOUT
        </button>
      </header>

      {/* BOSS BATTLE SECTION */}
      <div style={{ background: "linear-gradient(180deg, #1e1b4b 0%, #020617 100%)", padding: "30px 20px" }}>
        <div style={{ maxWidth: "500px", margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <span style={{ fontWeight: "900", color: "#f43f5e", fontSize: "12px" }}>👹 PROCRASTINATION BOSS</span>
            <span style={{ fontWeight: "900", fontSize: "12px" }}>{bossHp}% HP</span>
          </div>
          <div style={{ width: "100%", height: "10px", background: "#450a0a", borderRadius: "20px", overflow: "hidden" }}>
            <div style={{ width: `${bossHp}%`, height: "100%", background: "#ef4444", transition: "width 0.5s ease" }} />
          </div>
          
          <div style={{ display: "flex", marginTop: "30px", gap: "20px", alignItems: "center" }}>
             <div style={{ width: "70px", height: "70px", borderRadius: "20px", background: "linear-gradient(135deg, #6366f1, #a855f7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "35px", boxShadow: "0 0 30px rgba(99, 102, 241, 0.4)" }}>🛡️</div>
             <div>
               <h2 style={{ margin: 0, fontSize: "22px", fontWeight: "900" }}>{rank}</h2>
               <p style={{ margin: 0, fontSize: "14px", color: "#fbbf24", fontWeight: "700" }}>Level {level} • {xp} Total XP</p>
             </div>
          </div>
        </div>
      </div>

      <main style={{ maxWidth: "500px", margin: "10px auto", padding: "0 20px" }}>
        
        {/* STATS TILES */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "25px" }}>
          <div style={{ flex: 1, background: "#1e293b", padding: "20px", borderRadius: "24px", border: "1px solid #334155" }}>
            <div style={{ fontSize: "24px", marginBottom: "5px" }}>🔥</div>
            <div style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "800" }}>TOP STREAK</div>
            <div style={{ fontWeight: "900", fontSize: "18px" }}>{habits.length > 0 ? Math.max(...habits.map(h => calcStreak(h.completions))) : 0} Days</div>
          </div>
          <div style={{ flex: 1, background: "#1e293b", padding: "20px", borderRadius: "24px", border: "1px solid #334155" }}>
            <div style={{ fontSize: "24px", marginBottom: "5px" }}>⚔️</div>
            <div style={{ fontSize: "10px", color: "#94a3b8", fontWeight: "800" }}>DAILY MISSION</div>
            <div style={{ fontWeight: "900", fontSize: "18px" }}>{dailyDone}/{habits.length}</div>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div style={{ display: "flex", background: "#1e293b", padding: "5px", borderRadius: "16px", marginBottom: "20px" }}>
          {["today", "inventory"].map(t => (
            <button key={t} onClick={() => setActiveTab(t)} style={{ flex: 1, padding: "12px", border: "none", borderRadius: "12px", background: activeTab === t ? "#6366f1" : "transparent", color: "#fff", fontWeight: "800", cursor: "pointer", transition: "0.2s" }}>
              {t.toUpperCase()}
            </button>
          ))}
        </div>

        {activeTab === "today" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {habits.map(h => {
              const s = h.completions?.[todayKey] || 0;
              return (
                <div key={h.id} onClick={() => cycleStatus(h.id)} style={{ 
                  background: s === 2 ? "rgba(99, 102, 241, 0.05)" : "#1e293b", padding: "20px", borderRadius: "24px", display: "flex", alignItems: "center", cursor: "pointer", 
                  border: `2px solid ${s === 2 ? h.color : "transparent"}`, transition: "0.2s"
                }}>
                  <div style={{ width: "45px", height: "45px", borderRadius: "15px", background: s === 2 ? h.color : s === 1 ? `${h.color}33` : "#020617", border: `2px solid ${h.color}`, marginRight: "15px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>
                    {s === 2 ? "⚔️" : s === 1 ? "🛡️" : ""}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: 0, fontSize: "16px", color: s === 2 ? "#64748b" : "#fff", fontWeight: "700" }}>{h.name}</h3>
                    <p style={{ margin: 0, fontSize: "11px", color: h.color, fontWeight: "800" }}>{s === 2 ? "SLAYED" : s === 1 ? "BATTLING..." : "READY"}</p>
                  </div>
                  <div style={{ fontSize: "24px" }}>{h.icon || "✨"}</div>
                </div>
              );
            })}
            <button onClick={() => {
              const n = prompt("Quest Name?");
              const i = prompt("Emoji Icon?");
              if(n) save([...habits, { id: Date.now(), name: n, icon: i || "⭐", color: COLORS[habits.length % COLORS.length], completions: {} }]);
            }} style={{ padding: "25px", borderRadius: "24px", border: "2px dashed #334155", background: "none", color: "#475569", fontWeight: "900", cursor: "pointer" }}>
              + FORGE NEW HABIT
            </button>
          </div>
        )}

        {activeTab === "inventory" && (
          <div style={{ background: "#1e293b", padding: "30px", borderRadius: "28px", textAlign: "center", border: "1px solid #334155" }}>
            <h3 style={{ color: "#fbbf24", margin: "0 0 20px 0" }}>HERO INVENTORY</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "15px" }}>
              {[...Array(6)].map((_, i) => (
                <div key={i} style={{ padding: "20px", background: i < level ? "linear-gradient(135deg, #312e81, #1e1b4b)" : "#020617", borderRadius: "20px", opacity: i < level ? 1 : 0.2, border: "1px solid #334155" }}>
                  <div style={{ fontSize: "28px" }}>{["🥇", "🏹", "🔮", "🗡️", "👑", "🌌"][i]}</div>
                  <div style={{ fontSize: "10px", marginTop: "8px", fontWeight: "900", color: "#818cf8" }}>LVL {i+1}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}