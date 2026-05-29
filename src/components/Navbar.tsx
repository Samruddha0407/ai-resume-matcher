/**
 * Navbar.tsx — Persistent top navigation bar
 */
import React from "react";

interface NavbarProps {
  currentPage: string;
  user: { username: string; email: string } | null;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export default function Navbar({ currentPage, user, onNavigate, onLogout }: NavbarProps) {
  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-inner">
          {/* Logo */}
          <div className="navbar-logo" onClick={() => onNavigate("home")} id="nav-logo">
            <div className="logo-icon">🧠</div>
            <span>ResuMatch<span style={{ color: "var(--accent-light)" }}>.ai</span></span>
          </div>

          {/* Links */}
          <div className="navbar-links">
            {user ? (
              <>
                <div className="nav-user-badge">
                  <span>👤</span>
                  <span>{user.username}</span>
                </div>
                {currentPage === "results" && (
                  <button
                    id="nav-feedback"
                    className="nav-btn nav-btn-ghost"
                    onClick={() => onNavigate("feedback")}
                  >
                    Feedback
                  </button>
                )}
                <button
                  id="nav-upload"
                  className="nav-btn nav-btn-ghost"
                  onClick={() => onNavigate("upload")}
                >
                  New Check
                </button>
                <button
                  id="nav-logout"
                  className="nav-btn nav-btn-ghost"
                  onClick={onLogout}
                  style={{ color: "var(--red)" }}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  id="nav-login"
                  className="nav-btn nav-btn-ghost"
                  onClick={() => onNavigate("auth")}
                >
                  Login
                </button>
                <button
                  id="nav-signup"
                  className="nav-btn nav-btn-accent"
                  onClick={() => onNavigate("auth")}
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
