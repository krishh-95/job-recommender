import { useState, useRef } from "react";
import "./App.css";

// --- TF-IDF Engine (client-side) ---
function tokenize(text) {
  return text.toLowerCase().replace(/[^a-z0-9+#.\s]/g, "").split(/\s+/).filter(Boolean);
}

function computeTFIDF(docs) {
  const N = docs.length;
  const df = {};
  const tokenized = docs.map(tokenize);
  tokenized.forEach((tokens) => {
    const seen = new Set();
    tokens.forEach((t) => {
      if (!seen.has(t)) { df[t] = (df[t] || 0) + 1; seen.add(t); }
    });
  });
  return tokenized.map((tokens) => {
    const tf = {};
    tokens.forEach((t) => (tf[t] = (tf[t] || 0) + 1));
    const vec = {};
    Object.keys(tf).forEach((t) => {
      vec[t] = (tf[t] / tokens.length) * Math.log(N / (df[t] || 1));
    });
    return vec;
  });
}

function cosineSim(a, b) {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let dot = 0, magA = 0, magB = 0;
  keys.forEach((k) => {
    const va = a[k] || 0, vb = b[k] || 0;
    dot += va * vb; magA += va * va; magB += vb * vb;
  });
  return magA && magB ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;
}

// --- Job Dataset (for counting/display only, actual jobs from API) ---
const JOBS = [
  { id: 1, title: "Data Scientist", location: "Bangalore" },
  { id: 2, title: "Backend Developer", location: "Bangalore" },
  { id: 3, title: "Frontend Developer", location: "Hyderabad" },
  { id: 4, title: "ML Engineer", location: "Bangalore" },
  { id: 5, title: "Full Stack Developer", location: "Chennai" },
  { id: 6, title: "DevOps Engineer", location: "Hyderabad" },
  { id: 7, title: "Data Analyst", location: "Chennai" },
  { id: 8, title: "React Native Developer", location: "Bangalore" },
  { id: 9, title: "NLP Engineer", location: "Hyderabad" },
  { id: 10, title: "Cloud Architect", location: "Chennai" },
  // Many more jobs available via API...
];

const LOCATIONS = ["Bangalore", "Chennai", "Delhi", "Hyderabad", "Mumbai", "Pune", "Remote"];
const SKILL_SUGGESTIONS = ["Python", "JavaScript", "React", "Machine Learning", "SQL", "Docker", "AWS", "TypeScript", "Node.js", "TensorFlow", "Django", "Flask", "CSS", "Kubernetes", "Data Analysis", "Java", "Go", "Rust", "Ruby", "Angular", "Vue.js", "Spring Boot", "DevOps"];

const TYPE_COLORS = {
  "Full-time": { bg: "#EFF6FF", color: "#1D4ED8", border: "#BFDBFE" },
  "Contract": { bg: "#FFF7ED", color: "#C2410C", border: "#FED7AA" },
};

const SOURCE_COLORS = {
  linkedin: { bg: "#EFF6FF", color: "#0A66C2", border: "#BFDBFE", label: "LinkedIn" },
  naukri: { bg: "#F0FDF4", color: "#059669", border: "#BBF7D0", label: "Naukri" },
  indeed: { bg: "#FEF3C7", color: "#B45309", border: "#FDE68A", label: "Indeed" },
};

const EXPERIENCE_LEVELS = ["Fresher", "0-1 years", "1-3 years", "3-5 years", "5+ years"];
const JOB_TYPES = ["Full-time", "Part-time", "Internship", "Contract", "Remote"];
const DISTANCE_OPTIONS = ["Any", "Within 10km", "Within 25km", "Within 50km"];

function InitialsAvatar({ name }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const hue = name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
  return (
    <div style={{
      width: 44, height: 44, borderRadius: 10, flexShrink: 0,
      background: `hsl(${hue},55%,92%)`, color: `hsl(${hue},55%,35%)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
      border: `1.5px solid hsl(${hue},40%,82%)`,
    }}>
      {initials}
    </div>
  );
}

function SkillTag({ label, onRemove }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: "#EFF6FF", color: "#1D4ED8", padding: "4px 10px",
      borderRadius: 20, fontSize: 12.5, fontFamily: "'DM Sans', sans-serif",
      fontWeight: 500, border: "1px solid #BFDBFE",
    }}>
      {label}
      <span
        onClick={onRemove}
        style={{ cursor: "pointer", color: "#93C5FD", fontWeight: 700, fontSize: 14, lineHeight: 1, marginLeft: 2 }}
        onMouseEnter={e => e.target.style.color = "#2563EB"}
        onMouseLeave={e => e.target.style.color = "#93C5FD"}
      >×</span>
    </span>
  );
}

function MatchRing({ pct }) {
  const r = 22, circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  const color = pct >= 70 ? "#2563EB" : pct >= 40 ? "#F59E0B" : "#EF4444";
  return (
    <div style={{ position: "relative", width: 60, height: 60, flexShrink: 0 }}>
      <svg width="60" height="60" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="30" cy="30" r={r} fill="none" stroke="#E5E7EB" strokeWidth="4" />
        <circle cx="30" cy="30" r={r} fill="none" stroke={color} strokeWidth="4"
          strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round"
          style={{ transition: "stroke-dasharray 0.7s cubic-bezier(.4,0,.2,1)" }} />
      </svg>
      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontSize: 13, fontWeight: 700, color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1 }}>{pct}%</span>
      </div>
    </div>
  );
}

function JobCard({ job, score, index }) {
  const [hovered, setHovered] = useState(false);
  const pct = Math.round(score * 100);
  const typeStyle = TYPE_COLORS[job.type] || TYPE_COLORS["Full-time"];
  const sourceStyle = SOURCE_COLORS[job.source] || SOURCE_COLORS.linkedin;

  return (
    <a
      href={job.url}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        textDecoration: "none",
        background: "#fff",
        border: `1.5px solid ${hovered ? "#93C5FD" : "#E5E7EB"}`,
        borderRadius: 14,
        padding: "20px 22px",
        display: "flex", gap: 16, alignItems: "flex-start",
        transition: "border-color 0.2s, box-shadow 0.2s, transform 0.2s",
        boxShadow: hovered ? "0 8px 24px rgba(37,99,235,0.10)" : "0 1px 4px rgba(0,0,0,0.05)",
        transform: hovered ? "translateY(-2px)" : "none",
        cursor: "pointer",
        animation: `fadeSlideIn 0.4s ease ${index * 0.08}s both`,
      }}
    >
      <InitialsAvatar name={job.company} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#111827", fontFamily: "'DM Sans', sans-serif", letterSpacing: "-0.2px" }}>{job.title}</div>
            <div style={{ fontSize: 13, color: "#6B7280", marginTop: 1, fontFamily: "'DM Sans', sans-serif" }}>{job.company}</div>
          </div>
          <MatchRing pct={pct} />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12, alignItems: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12.5, color: "#6B7280", fontFamily: "'DM Sans', sans-serif" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>
            {job.location}
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12.5, color: "#6B7280", fontFamily: "'DM Sans', sans-serif" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
            {job.salary}
          </span>
          <span style={{
            fontSize: 11.5, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
            padding: "2px 9px", borderRadius: 20,
            background: typeStyle.bg, color: typeStyle.color, border: `1px solid ${typeStyle.border}`,
          }}>{job.type}</span>
          <span style={{
            fontSize: 11, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
            padding: "2px 9px", borderRadius: 20,
            background: sourceStyle.bg, color: sourceStyle.color, border: `1px solid ${sourceStyle.border}`,
            display: "inline-flex", alignItems: "center", gap: 4,
          }}>
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            {sourceStyle.label}
          </span>
        </div>

        <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 5 }}>
          {job.skills.split(" ").slice(0, 6).map((s) => (
            <span key={s} style={{
              fontSize: 11, padding: "3px 8px", borderRadius: 6,
              background: "#F8FAFC", color: "#64748B",
              border: "1px solid #E2E8F0", fontFamily: "'DM Mono', monospace",
            }}>{s}</span>
          ))}
          {job.skills.split(" ").length > 6 && (
            <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "#F1F5F9", color: "#94A3B8", border: "1px solid #E2E8F0", fontFamily: "'DM Mono', monospace" }}>
              +{job.skills.split(" ").length - 6} more
            </span>
          )}
        </div>
      </div>
    </a>
  );
}

function StepBadge({ n, active, done }) {
  return (
    <div style={{
      width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, flexShrink: 0,
      background: done ? "#2563EB" : active ? "#EFF6FF" : "#F1F5F9",
      color: done ? "#fff" : active ? "#2563EB" : "#9CA3AF",
      border: `2px solid ${done ? "#2563EB" : active ? "#93C5FD" : "#E5E7EB"}`,
      transition: "all 0.3s",
    }}>
      {done ? "✓" : n}
    </div>
  );
}

export default function JobRecommender() {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState([]);
  const [results, setResults] = useState(null);
  const [jobSuggestions, setJobSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [suggestedRole, setSuggestedRole] = useState("");
  const [totalFound, setTotalFound] = useState(0);
  const [experienceLevel, setExperienceLevel] = useState("");
  const [jobType, setJobType] = useState("");
  const [distance, setDistance] = useState("Any");
  const inputRef = useRef(null);

  const addSkill = (skill) => {
    const s = skill.trim();
    if (s && !skills.find((x) => x.toLowerCase() === s.toLowerCase())) {
      setSkills([...skills, s]);
    }
    setSkillInput("");
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const filteredSuggestions = SKILL_SUGGESTIONS.filter(
    (s) => s.toLowerCase().includes(skillInput.toLowerCase()) && !skills.find((x) => x.toLowerCase() === s.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!location || skills.length === 0) return;
    
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          skills,
          location,
          experienceLevel,
          jobType,
          distance,
        }),
      });

      const data = await res.json();
      setResults(data.results || []);
      setJobSuggestions(data.suggestions || []);
      setSuggestedRole(data.suggestedRole || "");
      setTotalFound(data.totalFound || 0);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      setResults([]);
      setJobSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => { setName(""); setLocation(""); setSkills([]); setSkillInput(""); setResults(null); setJobSuggestions([]); setLoading(false); setSuggestedRole(""); setTotalFound(0); setExperienceLevel(""); setJobType(""); setDistance("Any"); };

  const step1done = !!name.trim();
  const step2done = !!location;
  const step3done = skills.length > 0;
  const canSubmit = step1done && step2done && step3done;

  const inputStyle = {
    width: "100%", boxSizing: "border-box",
    background: "#fff", border: "1.5px solid #E5E7EB",
    borderRadius: 10, padding: "12px 16px",
    color: "#111827", fontSize: 14,
    fontFamily: "'DM Sans', sans-serif",
    outline: "none", transition: "border-color 0.2s",
  };

  const handleInputFocus = (e) => {
    e.target.style.borderColor = "#93C5FD";
  };

  const handleInputBlur = (e) => {
    e.target.style.borderColor = "#E5E7EB";
  };

  return (
    <div style={{ minHeight: "100vh", background: "#F0F4FF", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap');
        @keyframes fadeSlideIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0%,100% { opacity:.6 } 50% { opacity:1 } }
        input::placeholder { color: #9CA3AF; }
      `}</style>

      {/* Navbar */}
      <nav style={{
        background: "#fff", borderBottom: "1px solid #E5E7EB",
        padding: "0 32px", height: 60,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        position: "sticky", top: 0, zIndex: 100,
        boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "linear-gradient(135deg, #2563EB, #1D4ED8)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
              <path d="M21 13.255A23.931 23.931 0 0 1 12 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2m4 6h.01M5 20h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2z" />
            </svg>
          </div>
          <span style={{ fontSize: 17, fontWeight: 700, color: "#111827", letterSpacing: "-0.3px" }}>JobMatch</span>
          <span style={{
            fontSize: 10.5, fontWeight: 600, color: "#2563EB",
            background: "#EFF6FF", padding: "2px 7px", borderRadius: 20, border: "1px solid #BFDBFE",
          }}>AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 13, color: "#6B7280" }}>55+ positions · 7 cities</span>
          {results !== null && (
            <button onClick={reset} style={{
              background: "#2563EB", color: "#fff", border: "none", borderRadius: 8,
              padding: "7px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif",
            }}>New Search</button>
          )}
        </div>
      </nav>

      {results === null ? (
        <>
          {/* Hero */}
          <div style={{
            background: "linear-gradient(135deg, #1E3A8A 0%, #2563EB 60%, #3B82F6 100%)",
            padding: "36px 32px 56px", textAlign: "center", position: "relative", overflow: "hidden",
          }}>
            <div style={{
              position: "absolute", inset: 0, opacity: 0.06,
              backgroundImage: "radial-gradient(circle at 20% 50%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 20%, #fff 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }} />
            <div style={{ position: "relative" }}>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: "rgba(255,255,255,0.15)", color: "#BFDBFE",
                padding: "5px 14px", borderRadius: 20, fontSize: 12.5, fontWeight: 500,
                marginBottom: 18, border: "1px solid rgba(255,255,255,0.2)",
              }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34D399", animation: "shimmer 2s infinite", display: "inline-block" }} />
                TF-IDF powered matching engine
              </div>
              <h1 style={{
                fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 700, color: "#fff",
                margin: "0 0 10px", letterSpacing: "-0.6px", lineHeight: 1.2,
              }}>
                Find your perfect role
              </h1>
              <p style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", margin: 0, fontWeight: 400 }}>
                AI-powered skill matching across 55+ jobs
              </p>
            </div>
          </div>

          {/* Form Card */}
          <div style={{ maxWidth: 680, margin: "-32px auto 0", padding: "0 24px 60px", position: "relative", zIndex: 10 }}>
            <div style={{
              background: "#fff", borderRadius: 18,
              boxShadow: "0 4px 32px rgba(37,99,235,0.1), 0 1px 4px rgba(0,0,0,0.06)",
              padding: "32px 32px",
              animation: "fadeSlideIn 0.4s ease",
            }}>
              {/* Steps indicator */}
              <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 32 }}>
                {[
                  { n: 1, label: "Your name", done: step1done, active: !step1done },
                  { n: 2, label: "Location", done: step2done, active: step1done && !step2done },
                  { n: 3, label: "Skills", done: step3done, active: step2done && !step3done },
                ].map((step, i) => (
                  <div key={step.n} style={{ display: "flex", alignItems: "center", flex: i < 2 ? 1 : "none" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <StepBadge n={step.n} active={step.active} done={step.done} />
                      <span style={{ fontSize: 11, color: step.done ? "#2563EB" : step.active ? "#374151" : "#9CA3AF", fontWeight: step.active ? 600 : 400, whiteSpace: "nowrap" }}>{step.label}</span>
                    </div>
                    {i < 2 && (
                      <div style={{ flex: 1, height: 2, background: step.done ? "#2563EB" : "#E5E7EB", margin: "0 8px", marginBottom: 20, borderRadius: 2, transition: "background 0.3s" }} />
                    )}
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                {/* Name */}
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>Full Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={handleInputFocus}
                    onBlur={handleInputBlur}
                    placeholder="e.g. KRISHNA J N"
                    style={inputStyle}
                    autoComplete="off"
                  />
                </div>

                {/* Location */}
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>Preferred Location</label>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {LOCATIONS.map((loc) => (
                      <button key={loc} onClick={() => setLocation(loc)}
                        style={{
                          padding: "9px 20px", borderRadius: 10, cursor: "pointer",
                          fontSize: 13.5, fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                          transition: "all 0.18s",
                          background: location === loc ? "#2563EB" : "#F8FAFC",
                          color: location === loc ? "#fff" : "#374151",
                          border: `1.5px solid ${location === loc ? "#2563EB" : "#E5E7EB"}`,
                          boxShadow: location === loc ? "0 2px 8px rgba(37,99,235,0.25)" : "none",
                        }}>{loc}</button>
                    ))}
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 7 }}>
                    Your Skills
                    {skills.length > 0 && <span style={{ marginLeft: 8, fontSize: 12, color: "#2563EB", fontWeight: 500 }}>{skills.length} added</span>}
                  </label>
                  {skills.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
                      {skills.map((s) => <SkillTag key={s} label={s} onRemove={() => setSkills(skills.filter((x) => x !== s))} />)}
                    </div>
                  )}
                  <div style={{ position: "relative" }}>
                    <input
                      ref={inputRef}
                      value={skillInput}
                      onChange={(e) => { setSkillInput(e.target.value); setShowSuggestions(true); }}
                      onFocus={(e) => { setShowSuggestions(true); handleInputFocus(e); }}
                      onBlur={(e) => { setTimeout(() => setShowSuggestions(false), 150); handleInputBlur(e); }}
                      onKeyDown={handleKeyDown}
                      placeholder="Type a skill and press Enter…"
                      style={inputStyle}
                      autoComplete="off"
                    />
                    {showSuggestions && skillInput && filteredSuggestions.length > 0 && (
                      <div style={{
                        position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0,
                        background: "#fff", border: "1.5px solid #E5E7EB", borderRadius: 10,
                        zIndex: 20, maxHeight: 180, overflow: "auto",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                      }}>
                        {filteredSuggestions.map((s, i) => (
                          <div key={s} onMouseDown={() => addSkill(s)}
                            style={{
                              padding: "10px 14px", cursor: "pointer", fontSize: 13.5,
                              color: "#374151", fontFamily: "'DM Sans', sans-serif",
                              borderBottom: i < filteredSuggestions.length - 1 ? "1px solid #F1F5F9" : "none",
                              display: "flex", alignItems: "center", gap: 8,
                            }}
                            onMouseEnter={e => { e.currentTarget.style.background = "#EFF6FF"; e.currentTarget.style.color = "#2563EB"; }}
                            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#374151"; }}
                          >
                            <span style={{ fontSize: 11, color: "#93C5FD", fontFamily: "'DM Mono', monospace" }}>+</span>
                            {s}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick add suggestions */}
                  {skills.length === 0 && !skillInput && (
                    <div style={{ marginTop: 10 }}>
                      <div style={{ fontSize: 11.5, color: "#9CA3AF", marginBottom: 6 }}>Quick add:</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                        {SKILL_SUGGESTIONS.slice(0, 8).map((s) => (
                          <button key={s} onClick={() => addSkill(s)} style={{
                            fontSize: 11.5, padding: "3px 10px", borderRadius: 20,
                            background: "#F8FAFC", color: "#6B7280",
                            border: "1px solid #E5E7EB", cursor: "pointer",
                            fontFamily: "'DM Sans', sans-serif", fontWeight: 400,
                          }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = "#93C5FD"; e.currentTarget.style.color = "#2563EB"; e.currentTarget.style.background = "#EFF6FF"; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = "#E5E7EB"; e.currentTarget.style.color = "#6B7280"; e.currentTarget.style.background = "#F8FAFC"; }}
                          >{s}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Filters Section */}
                <div style={{ 
                  background: "#F8FAFC", borderRadius: 12, padding: "16px 20px",
                  border: "1px solid #E5E7EB",
                }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
                    </svg>
                    Filters
                  </div>
                  
                  {/* Experience Level */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 6 }}>Experience Level</label>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {EXPERIENCE_LEVELS.map((exp) => (
                        <button key={exp} onClick={() => setExperienceLevel(experienceLevel === exp ? "" : exp)}
                          style={{
                            padding: "6px 12px", borderRadius: 20, cursor: "pointer",
                            fontSize: 12, fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                            background: experienceLevel === exp ? "#2563EB" : "#fff",
                            color: experienceLevel === exp ? "#fff" : "#6B7280",
                            border: `1px solid ${experienceLevel === exp ? "#2563EB" : "#E5E7EB"}`,
                            transition: "all 0.15s",
                          }}>{exp}</button>
                      ))}
                    </div>
                  </div>

                  {/* Job Type */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 6 }}>Job Type</label>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {JOB_TYPES.map((type) => (
                        <button key={type} onClick={() => setJobType(jobType === type ? "" : type)}
                          style={{
                            padding: "6px 12px", borderRadius: 20, cursor: "pointer",
                            fontSize: 12, fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                            background: jobType === type ? "#059669" : "#fff",
                            color: jobType === type ? "#fff" : "#6B7280",
                            border: `1px solid ${jobType === type ? "#059669" : "#E5E7EB"}`,
                            transition: "all 0.15s",
                          }}>{type}</button>
                      ))}
                    </div>
                  </div>

                  {/* Distance */}
                  <div>
                    <label style={{ fontSize: 12, color: "#6B7280", display: "block", marginBottom: 6 }}>Distance</label>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {DISTANCE_OPTIONS.map((dist) => (
                        <button key={dist} onClick={() => setDistance(dist)}
                          style={{
                            padding: "6px 12px", borderRadius: 20, cursor: "pointer",
                            fontSize: 12, fontFamily: "'DM Sans', sans-serif", fontWeight: 500,
                            background: distance === dist ? "#F59E0B" : "#fff",
                            color: distance === dist ? "#fff" : "#6B7280",
                            border: `1px solid ${distance === dist ? "#F59E0B" : "#E5E7EB"}`,
                            transition: "all 0.15s",
                          }}>{dist}</button>
                      ))}
                    </div>
                  </div>

                  {/* Active filters summary */}
                  {(experienceLevel || jobType || distance !== "Any") && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #E5E7EB" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 11, color: "#9CA3AF" }}>Active:</span>
                        {experienceLevel && (
                          <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 12, background: "#EFF6FF", color: "#2563EB", fontWeight: 500 }}>
                            {experienceLevel}
                          </span>
                        )}
                        {jobType && (
                          <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 12, background: "#F0FDF4", color: "#059669", fontWeight: 500 }}>
                            {jobType}
                          </span>
                        )}
                        {distance !== "Any" && (
                          <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 12, background: "#FEF3C7", color: "#B45309", fontWeight: 500 }}>
                            {distance}
                          </span>
                        )}
                        <button 
                          onClick={() => { setExperienceLevel(""); setJobType(""); setDistance("Any"); }}
                          style={{ fontSize: 11, color: "#EF4444", background: "none", border: "none", cursor: "pointer", marginLeft: 4 }}
                        >Clear all</button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit */}
                <button
                  onClick={handleSubmit}
                  disabled={!canSubmit || loading}
                  style={{
                    width: "100%", padding: "13px", borderRadius: 10, border: "none",
                    background: canSubmit && !loading ? "linear-gradient(135deg, #2563EB, #1D4ED8)" : "#E5E7EB",
                    color: canSubmit && !loading ? "#fff" : "#9CA3AF",
                    fontSize: 15, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                    cursor: canSubmit && !loading ? "pointer" : "not-allowed",
                    transition: "all 0.2s", letterSpacing: "0.1px",
                    boxShadow: canSubmit && !loading ? "0 4px 16px rgba(37,99,235,0.3)" : "none",
                    marginTop: 24,
                  }}
                  onMouseEnter={e => { if (canSubmit && !loading) e.currentTarget.style.boxShadow = "0 6px 20px rgba(37,99,235,0.4)"; }}
                  onMouseLeave={e => { if (canSubmit && !loading) e.currentTarget.style.boxShadow = "0 4px 16px rgba(37,99,235,0.3)"; }}
                >
                  {loading ? "Finding Jobs..." : "Find Matching Jobs →"}
                </button>
              </div>
            </div>

            {/* Stats row */}
            <div style={{ display: "flex", gap: 12, marginTop: 20, flexWrap: "wrap" }}>
              {[
                { value: "55+", label: "Open positions" },
                { value: "7", label: "Cities covered" },
                { value: "TF-IDF", label: "Matching engine" },
              ].map(stat => (
                <div key={stat.label} style={{
                  flex: 1, minWidth: 120, background: "#fff", borderRadius: 12, padding: "14px 16px",
                  border: "1px solid #E5E7EB", textAlign: "center",
                }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: "#2563EB" }}>{stat.value}</div>
                  <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* Results View */
        <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 24px 60px" }}>
          {/* Results header */}
          <div style={{
            background: "#fff", borderRadius: 14, padding: "20px 24px",
            border: "1px solid #E5E7EB", marginBottom: 20,
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            animation: "fadeSlideIn 0.3s ease",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", letterSpacing: "-0.3px" }}>
                  {results.length > 0 ? `${results.length} roles matched` : "No matches found"}
                  {results.length > 0 && <span style={{ fontSize: 13, fontWeight: 400, color: "#6B7280", marginLeft: 8 }}>in {location}</span>}
                </div>
                <div style={{ fontSize: 13, color: "#6B7280", marginTop: 3 }}>
                  Searching as <span style={{ color: "#2563EB", fontWeight: 600 }}>{name}</span> · Skills: {skills.join(", ")}
                </div>
                {suggestedRole && (
                  <div style={{ marginTop: 8 }}>
                    <span style={{
                      fontSize: 12, padding: "4px 12px", borderRadius: 20,
                      background: "linear-gradient(135deg, #2563EB, #1D4ED8)", color: "#fff",
                      fontWeight: 600,
                    }}>
                      Suggested Role: {suggestedRole}
                    </span>
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={reset} style={{
                  background: "#EFF6FF", color: "#2563EB", border: "1px solid #BFDBFE",
                  borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600,
                  cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                }}>← New Search</button>
              </div>
            </div>
            {results.length > 0 && (
              <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
                {skills.map(s => (
                  <span key={s} style={{
                    fontSize: 12, padding: "3px 10px", borderRadius: 20,
                    background: "#EFF6FF", color: "#1D4ED8", border: "1px solid #BFDBFE",
                    fontWeight: 500,
                  }}>{s}</span>
                ))}
              </div>
            )}
          </div>

          {results.length === 0 ? (
            <div style={{
              background: "#fff", border: "1px solid #E5E7EB", borderRadius: 14,
              padding: "40px 24px", textAlign: "center",
              animation: "fadeSlideIn 0.3s ease",
            }}>
              <div style={{ fontSize: 48, marginBottom: 12, opacity: 0.4 }}>🔍</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: "#374151" }}>No jobs found in {location}</div>
              <div style={{ fontSize: 13, color: "#9CA3AF", marginTop: 6 }}>Search directly on job portals:</div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 20, maxWidth: 320, margin: "20px auto 0" }}>
                <a
                  href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(skills.join(" "))}&location=${encodeURIComponent(location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                    padding: "12px 20px", borderRadius: 10, textDecoration: "none",
                    background: "#0A66C2", color: "#fff", fontWeight: 600, fontSize: 14,
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  Search on LinkedIn
                </a>
                
                <a
                  href={`https://www.naukri.com/${encodeURIComponent(skills.join("-"))}-jobs-in-${encodeURIComponent(location.toLowerCase())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                    padding: "12px 20px", borderRadius: 10, textDecoration: "none",
                    background: "#059669", color: "#fff", fontWeight: 600, fontSize: 14,
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="7" width="20" height="14" rx="2"/>
                    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                  </svg>
                  Search on Naukri
                </a>
                
                <a
                  href={`https://www.indeed.com/jobs?q=${encodeURIComponent(skills.join(" "))}&l=${encodeURIComponent(location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                    padding: "12px 20px", borderRadius: 10, textDecoration: "none",
                    background: "#B45309", color: "#fff", fontWeight: 600, fontSize: 14,
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                  </svg>
                  Search on Indeed
                </a>
              </div>
              
              <button onClick={reset} style={{
                marginTop: 24, background: "#F3F4F6", color: "#374151",
                border: "1px solid #E5E7EB", borderRadius: 8, padding: "10px 24px",
                fontSize: 14, fontWeight: 600, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
              }}>← Try Different Search</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {results.map((r, i) => <JobCard key={r.job.id} job={r.job} score={r.score} index={i} />)}
            </div>
          )}

          {/* Suggestions from other locations */}
          {jobSuggestions.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <div style={{
                fontSize: 14, fontWeight: 600, color: "#6B7280", marginBottom: 12,
                display: "flex", alignItems: "center", gap: 8,
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M12 16v-4M12 8h.01"/>
                </svg>
                Similar roles in other cities
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {jobSuggestions.map((r, i) => {
                  const sourceStyle = SOURCE_COLORS[r.job.source] || SOURCE_COLORS.linkedin;
                  return (
                    <a
                      key={r.job.id}
                      href={r.job.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        textDecoration: "none",
                        background: "#FAFBFC", border: "1px solid #E5E7EB", borderRadius: 12,
                        padding: "16px 20px", display: "flex", alignItems: "center", gap: 14,
                        animation: `fadeSlideIn 0.3s ease ${i * 0.08}s both`,
                        transition: "border-color 0.2s, background 0.2s",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#93C5FD"; e.currentTarget.style.background = "#fff"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#E5E7EB"; e.currentTarget.style.background = "#FAFBFC"; }}
                    >
                      <InitialsAvatar name={r.job.company} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#374151" }}>{r.job.title}</div>
                        <div style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>
                          {r.job.company} · {r.job.location} · {r.job.salary}
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{
                          fontSize: 11, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
                          padding: "3px 8px", borderRadius: 16,
                          background: sourceStyle.bg, color: sourceStyle.color, border: `1px solid ${sourceStyle.border}`,
                        }}>
                          {sourceStyle.label}
                        </span>
                        <div style={{
                          fontSize: 12, fontWeight: 600, color: "#2563EB",
                          background: "#EFF6FF", padding: "4px 10px", borderRadius: 20,
                        }}>
                          {Math.round(r.score * 100)}% match
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          <div style={{ marginTop: 32, textAlign: "center", fontSize: 12, color: "#9CA3AF" }}>
            Ranked by TF-IDF cosine similarity · Showing top {results.length} results
          </div>

          {/* External Job Portal Links */}
          <div style={{
            marginTop: 32, background: "#F8FAFC", borderRadius: 14, padding: "24px",
            border: "1px solid #E5E7EB",
          }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: "#374151", marginBottom: 16, textAlign: "center" }}>
              Search for more jobs on:
            </div>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <a
                href={`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(skills.join(" "))}&location=${encodeURIComponent(location)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 18px", borderRadius: 8, textDecoration: "none",
                  background: "#0A66C2", color: "#fff", fontWeight: 600, fontSize: 13,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                </svg>
                LinkedIn
              </a>
              <a
                href={`https://www.naukri.com/${encodeURIComponent(skills.join("-"))}-jobs-in-${encodeURIComponent(location.toLowerCase())}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 18px", borderRadius: 8, textDecoration: "none",
                  background: "#059669", color: "#fff", fontWeight: 600, fontSize: 13,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="7" width="20" height="14" rx="2"/>
                  <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
                </svg>
                Naukri
              </a>
              <a
                href={`https://www.indeed.com/jobs?q=${encodeURIComponent(skills.join(" "))}&l=${encodeURIComponent(location)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 18px", borderRadius: 8, textDecoration: "none",
                  background: "#B45309", color: "#fff", fontWeight: 600, fontSize: 13,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/>
                  <path d="m21 21-4.35-4.35"/>
                </svg>
                Indeed
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}