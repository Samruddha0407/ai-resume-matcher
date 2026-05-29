/**
 * App.tsx — Root component / client-side router
 *
 * Pages:
 *   home     → HomePage     (Page 1)
 *   auth     → AuthPage     (Page 2: Login / Signup)
 *   upload   → UploadPage   (Page 3)
 *   results  → ResultsPage  (Page 4)
 *   feedback → FeedbackPage (Page 5)
 *
 * State:
 *   currentPage — active route
 *   user        — logged-in user (null = guest)
 *   result      — last match analysis result
 */

import React, { useState } from "react";
import Navbar      from "./components/Navbar";
import HomePage    from "./pages/HomePage";
import AuthPage    from "./pages/AuthPage";
import UploadPage  from "./pages/UploadPage";
import ResultsPage from "./pages/ResultsPage";
import FeedbackPage from "./pages/FeedbackPage";
import type { MatchResult } from "./pages/UploadPage";

const API = "/api";

type Page = "home" | "auth" | "upload" | "results" | "feedback";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [user, setUser]               = useState<{ username: string; email: string } | null>(null);
  const [result, setResult]           = useState<MatchResult | null>(null);

  /* ── Navigation ── */
  const navigate = (page: string) => {
    // Guard: results and feedback require a result
    if ((page === "results" || page === "feedback") && !result) {
      setCurrentPage("upload");
      return;
    }
    setCurrentPage(page as Page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ── Auth handlers ── */
  const handleLogin = (u: { username: string; email: string }) => setUser(u);

  const handleLogout = async () => {
    try {
      await fetch(`${API}/logout`, { method: "POST", credentials: "include" });
    } catch (_) {}
    setUser(null);
    setResult(null);
    setCurrentPage("home");
  };

  /* ── Results handler ── */
  const handleResults = (data: MatchResult) => setResult(data);

  /* ── Render active page ── */
  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage onNavigate={navigate} user={user} />;

      case "auth":
        return (
          <AuthPage
            onLogin={handleLogin}
            onNavigate={navigate}
          />
        );

      case "upload":
        return (
          <UploadPage
            onResults={handleResults}
            onNavigate={navigate}
          />
        );

      case "results":
        return result ? (
          <ResultsPage result={result} onNavigate={navigate} />
        ) : (
          <UploadPage onResults={handleResults} onNavigate={navigate} />
        );

      case "feedback":
        return result ? (
          <FeedbackPage result={result} onNavigate={navigate} />
        ) : (
          <UploadPage onResults={handleResults} onNavigate={navigate} />
        );

      default:
        return <HomePage onNavigate={navigate} user={user} />;
    }
  };

  return (
    <>
      <Navbar
        currentPage={currentPage}
        user={user}
        onNavigate={navigate}
        onLogout={handleLogout}
      />
      {renderPage()}
    </>
  );
}
