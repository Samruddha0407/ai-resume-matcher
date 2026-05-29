/**
 * Page 1: HomePage.tsx
 * Hero section with feature highlights and navigation CTA.
 */
import React from "react";

interface HomePageProps {
  onNavigate: (page: string) => void;
  user: { username: string } | null;
}

const features = [
  {
    emoji: "📊",
    title: "Match Percentage",
    desc: "TF-IDF + Cosine Similarity calculates exactly how well your resume aligns with the job.",
  },
  {
    emoji: "🎯",
    title: "Skill Gap Analysis",
    desc: "Instantly see which skills you have and which ones the employer wants but you're missing.",
  },
  {
    emoji: "💡",
    title: "Smart Suggestions",
    desc: "AI-powered recommendations tailored to your missing skills and career context.",
  },
  {
    emoji: "🧠",
    title: "Learning System",
    desc: "Reinforcement learning (Q-Learning) adapts suggestions based on your feedback over time.",
  },
  {
    emoji: "📄",
    title: "PDF & DOCX Support",
    desc: "Upload your resume in any format — PDF, DOCX, or plain text — for instant parsing.",
  },
  {
    emoji: "🔒",
    title: "Private & Secure",
    desc: "Your resume data is processed in real-time and never permanently stored.",
  },
];

const steps = [
  { num: "01", title: "Create Account", desc: "Sign up for free in seconds." },
  { num: "02", title: "Upload Resume", desc: "Drop your PDF or DOCX resume." },
  { num: "03", title: "Add Job Description", desc: "Paste the JD you're targeting." },
  { num: "04", title: "Get Insights", desc: "See your score, gaps, and how to fix them." },
];

export default function HomePage({ onNavigate, user }: HomePageProps) {
  return (
    <div className="page-wrapper animate-fade-in">
      {/* ── Hero ── */}
      <section className="hero">
        <div className="container">
          <div className="hero-badge">
            ✨ Powered by TF-IDF, Cosine Similarity &amp; Q-Learning
          </div>

          <h1 className="hero-title">
            Land Your Dream Job<br />
            with AI Precision
          </h1>

          <p className="hero-subtitle">
            Upload your resume, paste a job description, and get an instant match
            score with a skill-by-skill breakdown and personalized improvement suggestions.
          </p>

          <div className="hero-actions">
            {user ? (
              <button
                id="hero-cta-upload"
                className="btn btn-primary btn-lg"
                onClick={() => onNavigate("upload")}
              >
                🚀 Check My Resume
              </button>
            ) : (
              <>
                <button
                  id="hero-cta-signup"
                  className="btn btn-primary btn-lg"
                  onClick={() => onNavigate("auth")}
                >
                  🚀 Get Started Free
                </button>
                <button
                  id="hero-cta-demo"
                  className="btn btn-outline btn-lg"
                  onClick={() => onNavigate("upload")}
                >
                  Try Demo
                </button>
              </>
            )}
          </div>

          {/* Stats row */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "40px",
              marginTop: "56px",
              flexWrap: "wrap",
            }}
          >
            {[
              { value: "200+", label: "Skills Tracked" },
              { value: "TF-IDF", label: "Algorithm" },
              { value: "Q-Learning", label: "Feedback Engine" },
              { value: "Real-time", label: "Analysis" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div
                  style={{
                    fontSize: "1.6rem",
                    fontWeight: 900,
                    color: "var(--accent-light)",
                  }}
                >
                  {s.value}
                </div>
                <div className="text-sm text-muted">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ paddingBottom: "80px" }}>
        <div className="container">
          <h2
            className="text-center"
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              marginBottom: "12px",
            }}
          >
            Everything You Need to Get Hired
          </h2>
          <p className="text-muted text-center" style={{ marginBottom: "48px" }}>
            No guesswork. Get precise, data-driven feedback in seconds.
          </p>

          <div className="features-grid stagger">
            {features.map((f) => (
              <div key={f.title} className="feature-card animate-fade-up">
                <span className="feature-emoji">{f.emoji}</span>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section
        style={{
          background: "var(--bg-secondary)",
          borderTop: "1px solid var(--border)",
          borderBottom: "1px solid var(--border)",
          padding: "80px 0",
        }}
      >
        <div className="container">
          <h2
            className="text-center"
            style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "48px" }}
          >
            How It Works
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "32px",
            }}
          >
            {steps.map((step, i) => (
              <div key={step.num} className="text-center animate-fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    background: "linear-gradient(135deg, var(--accent), var(--accent-light))",
                    borderRadius: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.1rem",
                    fontWeight: 900,
                    color: "#fff",
                    margin: "0 auto 16px",
                    boxShadow: "0 4px 16px var(--accent-glow)",
                  }}
                >
                  {step.num}
                </div>
                <h4 style={{ fontWeight: 700, marginBottom: "8px" }}>{step.title}</h4>
                <p className="text-sm text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Footer ── */}
      <section style={{ padding: "80px 0", textAlign: "center" }}>
        <div className="container">
          <h2
            style={{ fontSize: "2rem", fontWeight: 900, marginBottom: "16px" }}
          >
            Ready to Optimize Your Resume?
          </h2>
          <p className="text-muted" style={{ marginBottom: "32px" }}>
            It's free. It's instant. It might just get you the interview.
          </p>
          <button
            id="home-bottom-cta"
            className="btn btn-primary btn-lg"
            onClick={() => onNavigate(user ? "upload" : "auth")}
          >
            {user ? "🎯 Analyze Now" : "✨ Start for Free"}
          </button>
        </div>
      </section>
    </div>
  );
}
