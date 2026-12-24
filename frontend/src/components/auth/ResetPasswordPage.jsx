import { useState } from "react";
import AuthBackground from "./AuthBackground";
import PasswordInput from "./PasswordInput";
import "./AuthRecovery.css";

export default function ResetPasswordPage({ onNavigate }) {
  const tokenFromUrl =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("token") || ""
      : "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [viewState, setViewState] = useState("form"); // "form" | "success" | "error"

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
    const next = {};

    if (!password) {
      next.password = "New password is required.";
    } else if (password.length < 8) {
      next.password = "Password must be at least 8 characters long.";
    }

    if (!confirmPassword) {
      next.confirmPassword = "Please confirm your new password.";
    } else if (confirmPassword !== password) {
      next.confirmPassword = "Passwords do not match.";
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      setViewState("success");
    }, 650);
  };

  return (
    <AuthBackground onNavigate={go}>
      <main className="auth-card auth-recovery-card">
        {viewState === "form" && (
          <>
            <div className="auth-icon-badge" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
              </svg>
            </div>

            <div className="auth-heading">
              <h1>Reset your password</h1>
              <p>Choose a strong new password for your account.</p>
            </div>

            {!tokenFromUrl && (
              <div className="auth-alert auth-alert--warning" role="status">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <span>Preview mode: no reset token in URL. Token verification will be handled by the backend.</span>
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className={`auth-field ${errors.password ? "has-error" : ""}`}>
                <label htmlFor="reset-new-password">
                  New Password <span className="auth-required">*</span>
                </label>
                <PasswordInput
                  id="reset-new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                  }}
                  autoComplete="new-password"
                  disabled={isLoading}
                  ariaInvalid={Boolean(errors.password)}
                  required
                />
                {errors.password && (
                  <p className="auth-field-error" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className={`auth-field ${errors.confirmPassword ? "has-error" : ""}`}>
                <label htmlFor="reset-confirm-password">
                  Confirm New Password <span className="auth-required">*</span>
                </label>
                <PasswordInput
                  id="reset-confirm-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({ ...prev, confirmPassword: "" }));
                    }
                  }}
                  autoComplete="new-password"
                  disabled={isLoading}
                  ariaInvalid={Boolean(errors.confirmPassword)}
                  required
                />
                {errors.confirmPassword && (
                  <p className="auth-field-error" role="alert">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <button type="submit" className="auth-submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="auth-spinner" aria-hidden="true" />
                    <span>Validating...</span>
                  </>
                ) : (
                  "Change Password"
                )}
              </button>

              <div className="auth-preview-switcher">
                <span>Preview state:</span>
                <button type="button" className="auth-link" onClick={() => setViewState("error")}>
                  Expired link error
                </button>
              </div>
            </form>
          </>
        )}

        {viewState === "success" && (
          <div className="auth-recovery-state">
            <div className="auth-icon-badge auth-icon-badge--success" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <div className="auth-heading">
              <h1>Password form validated</h1>
              <p>
                Your new password meets frontend validation rules. Backend token verification and password updates are still pending.
              </p>
            </div>
            <div className="auth-recovery-actions">
              <button type="button" className="auth-submit" onClick={() => go("/login")}>
                Return to Login
              </button>
              <button type="button" className="auth-link" onClick={() => setViewState("form")}>
                Back to form
              </button>
            </div>
          </div>
        )}

        {viewState === "error" && (
          <div className="auth-recovery-state">
            <div className="auth-icon-badge auth-icon-badge--error" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <div className="auth-heading">
              <h1>Reset link expired</h1>
              <p>
                This preview shows the error state when a password reset token is invalid or expired. Request a new link to continue.
              </p>
            </div>
            <div className="auth-recovery-actions">
              <button type="button" className="auth-submit" onClick={() => go("/forgot-password")}>
                Request New Link
              </button>
              <button type="button" className="auth-link" onClick={() => setViewState("form")}>
                Back to reset form
              </button>
            </div>
          </div>
        )}
      </main>
    </AuthBackground>
  );
}
