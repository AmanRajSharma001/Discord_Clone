import { useState } from "react";
import AuthBackground from "./AuthBackground";
import "./AuthRecovery.css";

export default function ForgotPasswordPage({ onNavigate }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const go = (path) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== "undefined") {
      window.history.pushState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter the email associated with your account.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setSubmitted(true);
    }, 650);
  };

  return (
    <AuthBackground onNavigate={go}>
      <main className="auth-card auth-recovery-card">
        {!submitted ? (
          <>
            <div className="auth-icon-badge" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <div className="auth-heading">
              <h1>Forgot your password?</h1>
              <p>
                Enter your email address and we&apos;ll prepare password reset instructions once email delivery is connected.
              </p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className={`auth-field ${error ? "has-error" : ""}`}>
                <label htmlFor="forgot-email">
                  Email <span className="auth-required">*</span>
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  autoComplete="email"
                  disabled={isLoading}
                  required
                />
                {error && (
                  <p className="auth-field-error" role="alert">
                    {error}
                  </p>
                )}
              </div>

              <button type="submit" className="auth-submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="auth-spinner" aria-hidden="true" />
                    <span>Preparing link...</span>
                  </>
                ) : (
                  "Send Reset Instructions"
                )}
              </button>

              <p className="auth-footer-note auth-recovery-center">
                Remembered your password?{" "}
                <button type="button" className="auth-link" onClick={() => go("/login")}>
                  Back to Login
                </button>
              </p>
            </form>
          </>
        ) : (
          <div className="auth-recovery-state">
            <div className="auth-icon-badge auth-icon-badge--success" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>

            <div className="auth-heading">
              <h1>Instructions prepared</h1>
              <p>
                If an account exists for <strong>{email}</strong>, a reset email would be sent here once the backend mailer is implemented.
              </p>
            </div>

            <div className="auth-alert auth-alert--info" role="status">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>Frontend preview only &mdash; no email was dispatched.</span>
            </div>

            <div className="auth-recovery-actions">
              <button
                type="button"
                className="auth-submit"
                onClick={() => go("/reset-password")}
              >
                Preview Reset Password Screen
              </button>
              <button
                type="button"
                className="auth-recovery-secondary"
                onClick={() => setSubmitted(false)}
              >
                Try another email
              </button>
              <button
                type="button"
                className="auth-link"
                onClick={() => go("/login")}
              >
                Back to Login
              </button>
            </div>
          </div>
        )}
      </main>
    </AuthBackground>
  );
}
