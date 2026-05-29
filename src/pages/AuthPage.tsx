/**
 * Page 2: AuthPage.tsx
 * Login / Signup toggle form with animated tabs.
 */
import React, { useState } from "react";

const API = "/api";

interface AuthPageProps {
  onLogin: (user: { username: string; email: string }) => void;
  onNavigate: (page: string) => void;
}

export default function AuthPage({ onLogin, onNavigate }: AuthPageProps) {
  const [tab, setTab]               = useState<"login" | "signup">("login");
  const [username, setUsername]     = useState("");
  const [email, setEmail]           = useState("");
  const [password, setPassword]     = useState("");
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [success, setSuccess]       = useState<string | null>(null);

  const reset = () => {
    setError(null);
    setSuccess(null);
    setUsername("");
    setEmail("");
    setPassword("");
  };

  const switchTab = (t: "login" | "signup") => {
    setTab(t);
    reset();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!username || !password) {
      setError("Please fill in all required fields.");
      return;
    }
    if (tab === "signup" && !email) {
      setError("Email is required for signup.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = tab === "login" ? "/login" : "/signup";
      const body: any = { username, password };
      if (tab === "signup") body.email = email;

      const res = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");

      setSuccess(data.message);
      setTimeout(() => {
        onLogin({ username: data.username, email: data.email || email });
        onNavigate("upload");
      }, 800);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="page-wrapper"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "40px 16px",
        background:
          "radial-gradient(ellipse at top, rgba(99,102,241,0.08) 0%, transparent 60%)",
      }}
    >
      <div className="animate-fade-up" style={{ width: "100%", maxWidth: "440px" }}>
        {/* Header */}
        <div className="text-center" style={{ marginBottom: "32px" }}>
          <div
            style={{
              fontSize: "2.8rem",
              marginBottom: "12px",
            }}
          >
            🧠
          </div>
          <h1
            style={{
              fontSize: "1.8rem",
              fontWeight: 900,
              background:
                "linear-gradient(135deg, var(--text-primary), var(--accent-light))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              marginBottom: "8px",
            }}
          >
            {tab === "login" ? "Welcome Back" : "Create Account"}
          </h1>
          <p className="text-muted text-sm">
            {tab === "login"
              ? "Sign in to continue to ResuMatch.ai"
              : "Start optimizing your resume for free"}
          </p>
        </div>

        {/* Card */}
        <div className="glass-card">
          {/* Tabs */}
          <div className="tabs">
            <button
              id="tab-login"
              className={`tab-btn ${tab === "login" ? "active" : ""}`}
              onClick={() => switchTab("login")}
            >
              Login
            </button>
            <button
              id="tab-signup"
              className={`tab-btn ${tab === "signup" ? "active" : ""}`}
              onClick={() => switchTab("signup")}
            >
              Sign Up
            </button>
          </div>

          {/* Alerts */}
          {error && (
            <div className="alert alert-error">
              <span>⚠️</span> {error}
            </div>
          )}
          {success && (
            <div className="alert alert-success">
              <span>✅</span> {success}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} id="auth-form">
            <div className="form-group">
              <label className="form-label" htmlFor="auth-username">
                Username
              </label>
              <input
                id="auth-username"
                type="text"
                className="form-input"
                placeholder="e.g. tejas_dev"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            {tab === "signup" && (
              <div className="form-group animate-fade-in">
                <label className="form-label" htmlFor="auth-email">
                  Email Address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label" htmlFor="auth-password">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                className="form-input"
                placeholder={tab === "signup" ? "Min 6 characters" : "Your password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={tab === "login" ? "current-password" : "new-password"}
                required
              />
            </div>

            <button
              id="auth-submit"
              type="submit"
              className="btn btn-primary w-full"
              style={{ marginTop: "8px" }}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  {tab === "login" ? "Signing in..." : "Creating account..."}
                </>
              ) : tab === "login" ? (
                "🔑 Sign In"
              ) : (
                "🚀 Create Account"
              )}
            </button>
          </form>

          {/* Demo note */}
          <div
            className="text-center text-xs text-muted"
            style={{ marginTop: "20px", lineHeight: 1.6 }}
          >
            Demo: use any username &amp; password (6+ chars).<br />
            No email verification required.
          </div>
        </div>

        {/* Skip link */}
        <div className="text-center" style={{ marginTop: "20px" }}>
          <button
            id="auth-skip"
            className="text-sm text-muted"
            style={{ background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}
            onClick={() => onNavigate("upload")}
          >
            Continue without account →
          </button>
        </div>
      </div>
    </div>
  );
}
