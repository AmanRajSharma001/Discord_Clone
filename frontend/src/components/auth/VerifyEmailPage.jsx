import { useEffect, useState } from "react";
import AuthBackground from "./AuthBackground";
import "./AuthRecovery.css";

export default function VerifyEmailPage({ onNavigate }) {
  const [status, setStatus] = useState("pending"); // "pending" | "success" | "error"
  const [cooldown, setCooldown] = useState(0);
  const [resendNotice, setResendNotice] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const go = (path) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== "undefined") {
      window.history.pushState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const handleResend = () => {
    setCooldown(30);
    setResendNotice("Resend preview triggered — email delivery requires backend integration.");
  };

  return (
    <AuthBackground onNavigate={go}>
      <main className="auth-card auth-recovery-card">
        {status === "pending" && (
          <div className="auth-recovery-state">
            <div className="auth-icon-badge" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>
            <div className="auth-heading">
              <h1>Check your inbox</h1>
              <p>
                Once backend authentication is enabled, click the verification link sent to your email to finish activating your account.
              </p>
            </div>

            {resendNotice && (
              <div className="auth-alert auth-alert--info" role="status">
                <span>{resendNotice}</span>
              </div>
            )}

            <div className="auth-recovery-actions">
              <button
                type="button"
                className="auth-submit"
                onClick={handleResend}
                disabled={cooldown > 0}
              >
                {cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend Verification Email"}
              </button>
              <button type="button" className="auth-link" onClick={() => go("/login")}>
                Back to Login
              </button>
            </div>
          </div>
        )}

        {status === "success" && (
          <div className="auth-recovery-state">
            <div className="auth-icon-badge auth-icon-badge--success" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div className="auth-heading">
              <h1>Email verified!</h1>
              <p>
                Success state preview &mdash; once connected to the backend, your account will be marked verified here.
              </p>
            </div>
            <div className="auth-recovery-actions">
              <button type="button" className="auth-submit" onClick={() => go("/login")}>
                Continue to Login
              </button>
            </div>
          </div>
        )}

        {status === "error" && (
          <div className="auth-recovery-state">
            <div className="auth-icon-badge auth-icon-badge--error" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <div className="auth-heading">
              <h1>Verification link invalid</h1>
              <p>
                Error state preview &mdash; this verification token may have expired or already been used.
              </p>
            </div>
            <div className="auth-recovery-actions">
              <button type="button" className="auth-submit" onClick={() => setStatus("pending")}>
                Request New Link
              </button>
            </div>
          </div>
        )}

        <div className="auth-state-tabs" role="tablist" aria-label="Preview verification states">
          <button
            type="button"
            role="tab"
            aria-selected={status === "pending"}
            className={status === "pending" ? "is-active" : ""}
            onClick={() => setStatus("pending")}
          >
            Pending
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={status === "success"}
            className={status === "success" ? "is-active" : ""}
            onClick={() => setStatus("success")}
          >
            Verified
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={status === "error"}
            className={status === "error" ? "is-active" : ""}
            onClick={() => setStatus("error")}
          >
            Error
          </button>
        </div>
      </main>
    </AuthBackground>
  );
}
