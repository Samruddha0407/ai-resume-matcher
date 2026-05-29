/**
 * Page 3: UploadPage.tsx
 * Resume upload + Job description input.
 * Sends files to Flask /api/match and navigates to Results.
 */
import React, { useState, useRef } from "react";

const API = "/api";

export interface MatchResult {
  match_percentage: number;
  present_skills: string[];
  missing_skills: string[];
  resume_skills: string[];
  jd_skills: string[];
  suggestions: { id: string; text: string; weight: number }[];
}

interface UploadPageProps {
  onResults: (data: MatchResult) => void;
  onNavigate: (page: string) => void;
}

const LOADING_STEPS = [
  "📄 Extracting text from resume...",
  "🔍 Preprocessing with NLP pipeline...",
  "📊 Computing TF-IDF vectors...",
  "🧮 Calculating cosine similarity...",
  "🎯 Identifying skill gaps...",
  "💡 Generating suggestions...",
];

export default function UploadPage({ onResults, onNavigate }: UploadPageProps) {
  const [resumeFile, setResumeFile]   = useState<File | null>(null);
  const [jdFile, setJdFile]           = useState<File | null>(null);
  const [jdText, setJdText]           = useState("");
  const [loading, setLoading]         = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError]             = useState<string | null>(null);
  const [resumeDrag, setResumeDrag]   = useState(false);

  const resumeRef = useRef<HTMLInputElement>(null);
  const jdRef     = useRef<HTMLInputElement>(null);

  /* ── Drag & Drop helpers ── */
  const onResumeDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setResumeDrag(false);
    const file = e.dataTransfer.files[0];
    if (file) setResumeFile(file);
  };

  /* ── Submit ── */
  const handleAnalyze = async () => {
    if (!resumeFile) { setError("Please upload your resume."); return; }
    if (!jdText && !jdFile) { setError("Please provide a job description."); return; }

    setError(null);
    setLoading(true);
    setLoadingStep(0);

    // Animate loading steps
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < LOADING_STEPS.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 700);

    try {
      const form = new FormData();
      form.append("resume", resumeFile);
      if (jdFile)  form.append("jd_file", jdFile);
      if (jdText)  form.append("jd_text", jdText);

      const res = await fetch(`${API}/match`, {
        method: "POST",
        credentials: "include",
        body: form,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed.");

      clearInterval(stepInterval);
      onResults(data as MatchResult);
      onNavigate("results");
    } catch (err: any) {
      clearInterval(stepInterval);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="page-wrapper animate-fade-in"
      style={{
        padding: "60px 16px",
        background:
          "radial-gradient(ellipse at top right, rgba(99,102,241,0.06) 0%, transparent 50%)",
      }}
    >
      <div className="container" style={{ maxWidth: "860px" }}>
        {/* Page header */}
        <div className="text-center" style={{ marginBottom: "48px" }}>
          <h1
            style={{
              fontSize: "2.2rem",
              fontWeight: 900,
              background: "linear-gradient(135deg, var(--text-primary), var(--accent-light))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              marginBottom: "10px",
            }}
          >
            Analyze Your Resume
          </h1>
          <p className="text-muted">
            Upload your resume and the job description to get your match score.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-error animate-fade-in">
            <span>⚠️</span> {error}
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: "24px",
            marginBottom: "32px",
          }}
        >
          {/* ── Resume Upload ── */}
          <div className="glass-card">
            <div className="section-title">
              <div
                className="section-title-icon"
                style={{ background: "rgba(99,102,241,0.15)" }}
              >
                📄
              </div>
              Your Resume
            </div>

            {/* Drop zone */}
            <div
              id="resume-dropzone"
              className={`upload-zone ${resumeFile ? "has-file" : ""} ${resumeDrag ? "drag-over" : ""}`}
              onClick={() => resumeRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setResumeDrag(true); }}
              onDragLeave={() => setResumeDrag(false)}
              onDrop={onResumeDrop}
            >
              <input
                ref={resumeRef}
                type="file"
                accept=".pdf,.docx,.txt"
                style={{ display: "none" }}
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                id="resume-file-input"
              />
              <span className="upload-icon">
                {resumeFile ? "✅" : "⬆️"}
              </span>
              <p className="upload-text-primary">
                {resumeFile ? resumeFile.name : "Drop your resume here"}
              </p>
              <p className="upload-text-secondary">
                {resumeFile
                  ? `${(resumeFile.size / 1024).toFixed(1)} KB — click to change`
                  : "PDF, DOCX or TXT • Click or drag & drop"}
              </p>
            </div>

            {resumeFile && (
              <button
                className="btn btn-danger btn-sm"
                style={{ marginTop: "12px", width: "100%" }}
                onClick={() => setResumeFile(null)}
                id="resume-clear"
              >
                ✕ Remove
              </button>
            )}
          </div>

          {/* ── Job Description ── */}
          <div className="glass-card">
            <div className="section-title">
              <div
                className="section-title-icon"
                style={{ background: "rgba(245,158,11,0.15)" }}
              >
                📋
              </div>
              Job Description
            </div>

            <textarea
              id="jd-textarea"
              className="form-input form-textarea"
              placeholder="Paste the full job description here…&#10;&#10;Include requirements, responsibilities and must-have skills for the best analysis."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              style={{ minHeight: "180px", marginBottom: "16px" }}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <hr className="divider" style={{ flex: 1, margin: 0 }} />
              <span className="text-xs text-muted">or upload file</span>
              <hr className="divider" style={{ flex: 1, margin: 0 }} />
            </div>

            <div
              id="jd-dropzone"
              className={`upload-zone ${jdFile ? "has-file" : ""}`}
              style={{ padding: "18px", marginTop: "14px" }}
              onClick={() => jdRef.current?.click()}
            >
              <input
                ref={jdRef}
                type="file"
                accept=".pdf,.docx,.txt"
                style={{ display: "none" }}
                onChange={(e) => setJdFile(e.target.files?.[0] || null)}
                id="jd-file-input"
              />
              <p className="upload-text-primary" style={{ fontSize: "0.875rem" }}>
                {jdFile ? `✅ ${jdFile.name}` : "📁 Upload JD file"}
              </p>
              <p className="upload-text-secondary">PDF, DOCX or TXT</p>
            </div>
          </div>
        </div>

        {/* ── Analyze Button ── */}
        <div className="text-center">
          <button
            id="analyze-btn"
            className="btn btn-primary btn-lg"
            onClick={handleAnalyze}
            disabled={loading}
            style={{ minWidth: "280px" }}
          >
            {loading ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span className="spinner" />
                  <span>Analyzing…</span>
                </div>
                <span
                  style={{ fontSize: "0.78rem", opacity: 0.8, fontWeight: 400 }}
                >
                  {LOADING_STEPS[loadingStep]}
                </span>
              </div>
            ) : (
              "🔍 Analyze Match"
            )}
          </button>

          <p className="text-xs text-muted" style={{ marginTop: "14px" }}>
            Analysis typically takes 3–8 seconds depending on file size.
          </p>
        </div>

        {/* ── Tips ── */}
        <div
          className="glass-card animate-fade-up"
          style={{ marginTop: "48px", padding: "20px 24px" }}
        >
          <p className="text-sm font-bold" style={{ marginBottom: "12px" }}>
            💡 Tips for best results
          </p>
          <ul
            className="text-sm text-muted"
            style={{ paddingLeft: "20px", lineHeight: "2" }}
          >
            <li>Use the full job description — not just the title</li>
            <li>Ensure your resume PDF has selectable text (not a scanned image)</li>
            <li>Include your skills section, work experience and education in your resume</li>
            <li>The more detail in the JD, the more accurate the skill gap analysis</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
