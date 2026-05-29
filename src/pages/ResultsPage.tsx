/**
 * Page 4: ResultsPage.tsx
 * Displays match percentage ring, skill breakdown, and suggestions.
 */
import React, { useEffect, useRef } from "react";
import SkillBadge from "../components/SkillBadge";
import type { MatchResult } from "./UploadPage";

interface ResultsPageProps {
  result: MatchResult;
  onNavigate: (page: string) => void;
}

/* Animated SVG ring */
function MatchRing({ percentage }: { percentage: number }) {
  const radius      = 88;
  const circumference = 2 * Math.PI * radius;
  const offset      = circumference - (circumference * percentage) / 100;

  const color =
    percentage >= 70 ? "#10b981" : percentage >= 40 ? "#f59e0b" : "#ef4444";

  const label =
    percentage >= 70
      ? "Excellent Match! 🎉"
      : percentage >= 40
      ? "Good Potential 👍"
      : "Needs Improvement 🛠️";

  return (
    <div className="match-ring-wrapper">
      <svg
        width="200"
        height="200"
        style={{ transform: "rotate(-90deg)" }}
        viewBox="0 0 200 200"
      >
        {/* Background track */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="14"
        />
        {/* Progress arc */}
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: "stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)",
            filter: `drop-shadow(0 0 8px ${color}88)`,
          }}
        />
      </svg>

      {/* Center text — positioned absolutely inside a relative wrapper */}
      <div
        style={{
          position: "relative",
          marginTop: "-200px",
          height: "200px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <span
          style={{
            fontSize: "3rem",
            fontWeight: 900,
            color: color,
            lineHeight: 1,
          }}
        >
          {percentage}%
        </span>
        <span
          style={{
            fontSize: "0.7rem",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "var(--text-secondary)",
            marginTop: "4px",
          }}
        >
          Match Score
        </span>
      </div>

      <p
        style={{
          fontSize: "1.1rem",
          fontWeight: 700,
          color,
          marginTop: "8px",
          textAlign: "center",
        }}
      >
        {label}
      </p>
    </div>
  );
}

/* Skills section card */
function SkillSection({
  title,
  icon,
  skills,
  variant,
  emptyMsg,
}: {
  title: string;
  icon: string;
  skills: string[];
  variant: "green" | "red" | "blue";
  emptyMsg: string;
}) {
  const colors: Record<string, string> = {
    green: "rgba(16,185,129,0.15)",
    red:   "rgba(239,68,68,0.15)",
    blue:  "rgba(99,102,241,0.15)",
  };

  return (
    <div className="glass-card animate-fade-up">
      <div className="section-title">
        <div
          className="section-title-icon"
          style={{ background: colors[variant] }}
        >
          {icon}
        </div>
        <span>{title}</span>
        <span
          className={`badge badge-${variant}`}
          style={{ marginLeft: "auto", fontSize: "0.72rem" }}
        >
          {skills.length}
        </span>
      </div>
      <div className="flex flex-wrap gap-2" style={{ minHeight: "40px" }}>
        {skills.length > 0 ? (
          skills.map((s, i) => (
            <SkillBadge key={i} skill={s} variant={variant} />
          ))
        ) : (
          <p className="text-sm text-muted" style={{ fontStyle: "italic" }}>
            {emptyMsg}
          </p>
        )}
      </div>
    </div>
  );
}

export default function ResultsPage({ result, onNavigate }: ResultsPageProps) {
  /* Trigger ring animation after mount */
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; }, []);

  const { match_percentage, present_skills, missing_skills, resume_skills, suggestions } = result;

  return (
    <div
      className="page-wrapper animate-fade-in"
      style={{ padding: "60px 16px" }}
    >
      <div className="container" style={{ maxWidth: "960px" }}>

        {/* Page header */}
        <div className="text-center" style={{ marginBottom: "48px" }}>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: 900,
              background: "linear-gradient(135deg, var(--text-primary), var(--accent-light))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              marginBottom: "8px",
            }}
          >
            Your Match Report
          </h1>
          <p className="text-muted text-sm">
            Here's how your resume stacks up against the job description.
          </p>
        </div>

        {/* ── Score Hero Card ── */}
        <div
          className="glass-card animate-fade-up"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "28px",
            marginBottom: "32px",
            padding: "48px 32px",
            background:
              "linear-gradient(135deg, var(--bg-card) 0%, rgba(99,102,241,0.05) 100%)",
            border: "1px solid rgba(99,102,241,0.2)",
          }}
        >
          <MatchRing percentage={match_percentage} />

          {/* Quick stats */}
          <div
            style={{
              display: "flex",
              gap: "32px",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {[
              { label: "Skills Matched",  value: present_skills.length, color: "var(--green)" },
              { label: "Skills Missing",  value: missing_skills.length, color: "var(--red)" },
              { label: "Total in Resume", value: resume_skills.length,  color: "var(--accent-light)" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div
                  style={{
                    fontSize: "1.8rem",
                    fontWeight: 900,
                    color: stat.color,
                  }}
                >
                  {stat.value}
                </div>
                <div className="text-xs text-muted" style={{ marginTop: "2px" }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Skills Breakdown ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "20px",
            marginBottom: "32px",
          }}
          className="stagger"
        >
          <SkillSection
            title="Matching Skills"
            icon="✅"
            skills={present_skills}
            variant="green"
            emptyMsg="No overlapping skills found."
          />
          <SkillSection
            title="Missing Skills"
            icon="❌"
            skills={missing_skills}
            variant="red"
            emptyMsg="You have all the required skills!"
          />
          <SkillSection
            title="Your Extra Skills"
            icon="⭐"
            skills={resume_skills.filter((s) => !present_skills.includes(s))}
            variant="blue"
            emptyMsg="No additional skills detected."
          />
        </div>

        {/* ── Suggestions Preview ── */}
        <div
          className="glass-card animate-fade-up"
          style={{
            background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
            border: "1px solid rgba(99,102,241,0.25)",
            marginBottom: "32px",
          }}
        >
          <div className="section-title" style={{ marginBottom: "20px" }}>
            <div
              className="section-title-icon"
              style={{ background: "rgba(99,102,241,0.2)" }}
            >
              💡
            </div>
            AI Suggestions
            <span
              className="badge badge-blue"
              style={{ marginLeft: "auto", fontSize: "0.72rem" }}
            >
              {suggestions.length} tips
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {suggestions.slice(0, 3).map((s, i) => (
              <div
                key={s.id}
                className="animate-slide-in"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "12px",
                  padding: "14px 18px",
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "12px",
                  animationDelay: `${i * 0.08}s`,
                }}
              >
                <span
                  style={{
                    background: "var(--accent)",
                    color: "#fff",
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.7rem",
                    fontWeight: 800,
                    flexShrink: 0,
                    marginTop: "2px",
                  }}
                >
                  {i + 1}
                </span>
                <p className="text-sm" style={{ lineHeight: 1.6 }}>
                  {s.text}
                </p>
              </div>
            ))}
          </div>

          {suggestions.length > 3 && (
            <p className="text-xs text-muted text-center" style={{ marginTop: "14px" }}>
              +{suggestions.length - 3} more suggestions on the Feedback page
            </p>
          )}
        </div>

        {/* ── Actions ── */}
        <div
          style={{
            display: "flex",
            gap: "16px",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            id="goto-feedback"
            className="btn btn-primary"
            onClick={() => onNavigate("feedback")}
          >
            🧠 Rate Suggestions
          </button>
          <button
            id="goto-upload-again"
            className="btn btn-outline"
            onClick={() => onNavigate("upload")}
          >
            🔄 Analyze Another
          </button>
        </div>
      </div>
    </div>
  );
}
