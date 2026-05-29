/**
 * Page 5: FeedbackPage.tsx
 * Yes/No feedback for each suggestion — triggers Q-Learning update on backend.
 */
import React, { useState } from "react";
import type { MatchResult } from "./UploadPage";

const API = "/api";

interface FeedbackPageProps {
  result: MatchResult;
  onNavigate: (page: string) => void;
}

type FeedbackState = "yes" | "no" | null;

export default function FeedbackPage({ result, onNavigate }: FeedbackPageProps) {
  const { suggestions, missing_skills } = result;

  // Track each suggestion's feedback status
  const [feedbackMap, setFeedbackMap] = useState<Record<string, FeedbackState>>({});
  const [submitting, setSubmitting]   = useState<string | null>(null);
  const [allDone, setAllDone]         = useState(false);

  const giveFeedback = async (id: string, fb: "yes" | "no") => {
    if (feedbackMap[id]) return; // already answered
    setSubmitting(id);

    try {
      await fetch(`${API}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ suggestion_id: id, feedback: fb }),
      });
    } catch (e) {
      console.error("Feedback error:", e);
    }

    const updated = { ...feedbackMap, [id]: fb };
    setFeedbackMap(updated);
    setSubmitting(null);

    // Check if all suggestions have been rated
    if (Object.keys(updated).length === suggestions.length) {
      setAllDone(true);
    }
  };

  const answeredCount = Object.keys(feedbackMap).length;
  const progressPct   = suggestions.length > 0
    ? Math.round((answeredCount / suggestions.length) * 100)
    : 0;

  return (
    <div
      className="page-wrapper animate-fade-in"
      style={{ padding: "60px 16px" }}
    >
      <div className="container" style={{ maxWidth: "760px" }}>

        {/* Header */}
        <div className="text-center" style={{ marginBottom: "48px" }}>
          <div style={{ fontSize: "3rem", marginBottom: "16px" }}>🧠</div>
          <h1
            style={{
              fontSize: "2rem",
              fontWeight: 900,
              background: "linear-gradient(135deg, var(--text-primary), var(--accent-light))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              marginBottom: "10px",
            }}
          >
            Rate the Suggestions
          </h1>
          <p className="text-muted" style={{ maxWidth: "480px", margin: "0 auto" }}>
            Your feedback trains the Q-Learning engine to prioritise the most helpful
            suggestions for everyone. Every vote improves the system.
          </p>
        </div>

        {/* Q-Learning explainer */}
        <div
          className="glass-card animate-fade-up"
          style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(99,102,241,0.03))",
            border: "1px solid rgba(99,102,241,0.2)",
            marginBottom: "28px",
            padding: "20px 24px",
          }}
        >
          <p className="text-sm font-bold" style={{ marginBottom: "8px", color: "var(--accent-light)" }}>
            ⚡ How Q-Learning works here
          </p>
          <p className="text-sm text-muted" style={{ lineHeight: 1.7 }}>
            Each suggestion has a Q-weight. When you click{" "}
            <span style={{ color: "var(--green)", fontWeight: 600 }}>👍 Helpful</span>, the
            weight increases. Click{" "}
            <span style={{ color: "var(--red)", fontWeight: 600 }}>👎 Not Helpful</span> and
            it decreases. Formula:{" "}
            <code
              style={{
                background: "rgba(255,255,255,0.06)",
                padding: "2px 8px",
                borderRadius: "4px",
                fontSize: "0.8rem",
                color: "var(--accent-light)",
              }}
            >
              Q_new = Q_old + 0.1 × (reward − Q_old)
            </code>
          </p>
        </div>

        {/* Progress bar */}
        <div style={{ marginBottom: "28px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
            }}
          >
            <span className="text-xs text-muted">Progress</span>
            <span className="text-xs" style={{ color: "var(--accent-light)", fontWeight: 600 }}>
              {answeredCount} / {suggestions.length} rated
            </span>
          </div>
          <div
            style={{
              height: "6px",
              background: "rgba(255,255,255,0.06)",
              borderRadius: "99px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${progressPct}%`,
                background: "linear-gradient(90deg, var(--accent), var(--accent-light))",
                borderRadius: "99px",
                transition: "width 0.5s ease",
                boxShadow: "0 0 8px var(--accent-glow)",
              }}
            />
          </div>
        </div>

        {/* Missing skills context */}
        {missing_skills.length > 0 && (
          <div
            className="glass-card animate-fade-up"
            style={{ marginBottom: "24px", padding: "16px 20px" }}
          >
            <p className="text-xs font-bold text-muted" style={{ marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>
              Skill gaps these suggestions address
            </p>
            <div className="flex flex-wrap gap-2">
              {missing_skills.slice(0, 8).map((s, i) => (
                <span key={i} className="badge badge-red">{s}</span>
              ))}
              {missing_skills.length > 8 && (
                <span className="badge badge-yellow">+{missing_skills.length - 8} more</span>
              )}
            </div>
          </div>
        )}

        {/* ── Suggestion Cards ── */}
        {!allDone ? (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            className="stagger"
          >
            {suggestions.map((s, i) => {
              const fb      = feedbackMap[s.id];
              const isPending = submitting === s.id;

              return (
                <div
                  key={s.id}
                  id={`suggestion-card-${i + 1}`}
                  className="glass-card animate-fade-up"
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "16px",
                    padding: "20px 22px",
                    border: fb === "yes"
                      ? "1px solid var(--green-border)"
                      : fb === "no"
                      ? "1px solid var(--red-border)"
                      : "1px solid var(--border)",
                    background: fb === "yes"
                      ? "rgba(16,185,129,0.04)"
                      : fb === "no"
                      ? "rgba(239,68,68,0.04)"
                      : "var(--bg-card)",
                    transition: "all 0.3s",
                  }}
                >
                  {/* Number badge */}
                  <div
                    style={{
                      minWidth: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      background: fb
                        ? fb === "yes" ? "var(--green-bg)" : "var(--red-bg)"
                        : "rgba(99,102,241,0.15)",
                      border: fb
                        ? fb === "yes" ? "1px solid var(--green-border)" : "1px solid var(--red-border)"
                        : "1px solid rgba(99,102,241,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.85rem",
                      fontWeight: 800,
                      color: fb === "yes"
                        ? "var(--green)"
                        : fb === "no"
                        ? "var(--red)"
                        : "var(--accent-light)",
                    }}
                  >
                    {fb === "yes" ? "👍" : fb === "no" ? "👎" : i + 1}
                  </div>

                  {/* Text */}
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: "0.95rem", lineHeight: 1.65, marginBottom: "4px" }}>
                      {s.text}
                    </p>
                    {fb && (
                      <p
                        className="text-xs"
                        style={{
                          color: fb === "yes" ? "var(--green)" : "var(--red)",
                          fontWeight: 600,
                          marginTop: "4px",
                        }}
                      >
                        {fb === "yes"
                          ? "✓ Marked helpful — Q-weight increased"
                          : "✗ Marked unhelpful — Q-weight decreased"}
                      </p>
                    )}
                  </div>

                  {/* Feedback buttons */}
                  <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                    <button
                      id={`feedback-yes-${i + 1}`}
                      className="feedback-btn feedback-btn-yes"
                      onClick={() => giveFeedback(s.id, "yes")}
                      disabled={!!fb || isPending}
                    >
                      {isPending ? <span className="spinner" style={{ width: 14, height: 14 }} /> : "👍"}
                      <span>Helpful</span>
                    </button>
                    <button
                      id={`feedback-no-${i + 1}`}
                      className="feedback-btn feedback-btn-no"
                      onClick={() => giveFeedback(s.id, "no")}
                      disabled={!!fb || isPending}
                    >
                      👎 <span>Not helpful</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ── All Done State ── */
          <div
            className="glass-card animate-fade-up text-center"
            style={{
              padding: "56px 32px",
              background: "linear-gradient(135deg, rgba(16,185,129,0.08), rgba(99,102,241,0.05))",
              border: "1px solid var(--green-border)",
            }}
          >
            <div style={{ fontSize: "4rem", marginBottom: "16px" }}>🎉</div>
            <h2 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: "10px" }}>
              All Done — Thank You!
            </h2>
            <p className="text-muted" style={{ marginBottom: "28px", maxWidth: "400px", margin: "0 auto 28px" }}>
              Your feedback has been saved. The Q-Learning engine has updated its weights
              to surface better suggestions next time.
            </p>

            {/* Feedback summary */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "32px",
                marginBottom: "32px",
              }}
            >
              <div>
                <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--green)" }}>
                  {Object.values(feedbackMap).filter((v) => v === "yes").length}
                </div>
                <div className="text-xs text-muted">Helpful</div>
              </div>
              <div>
                <div style={{ fontSize: "2rem", fontWeight: 900, color: "var(--red)" }}>
                  {Object.values(feedbackMap).filter((v) => v === "no").length}
                </div>
                <div className="text-xs text-muted">Not Helpful</div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap" }}>
              <button
                id="feedback-done-upload"
                className="btn btn-primary"
                onClick={() => onNavigate("upload")}
              >
                🔄 Analyze Another Resume
              </button>
              <button
                id="feedback-done-home"
                className="btn btn-outline"
                onClick={() => onNavigate("home")}
              >
                🏠 Back to Home
              </button>
            </div>
          </div>
        )}

        {/* Bottom nav */}
        {!allDone && (
          <div className="text-center" style={{ marginTop: "32px" }}>
            <button
              id="back-to-results"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate("results")}
            >
              ← Back to Results
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
