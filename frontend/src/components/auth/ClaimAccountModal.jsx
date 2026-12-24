import { useEffect, useState } from "react";
import "./GuestUI.css";

function ClaimAccountModalContent({ displayName = "", onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isSubmitting, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatusMessage("");

    const next = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = "Email is required to claim your account.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      next.email = "Please enter a valid email address.";
    }

    if (!password) {
      next.password = "Password is required.";
    } else if (password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setStatusMessage(
        "Claim form validated! Account claiming requires backend authentication and database integration (pending)."
      );
    }, 600);
  };

  return (
    <div
      className="guest-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
    >
      <form className="guest-modal" onSubmit={handleSubmit} noValidate>
        <button
          type="button"
          className="guest-modal-close"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close modal"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="guest-modal-badge guest-modal-badge--claim" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        <h2 id="claim-modal-title">Claim your account</h2>
        <p className="guest-modal-subtitle">
          {displayName
            ? `Keep your guest preview name "${displayName}" by linking an email and password once backend auth is ready.`
            : "Link an email and password to claim your account once backend authentication is ready."}
        </p>

        {statusMessage && (
          <div className="guest-status-notice" role="status">
            {statusMessage}
          </div>
        )}

        <div className={`guest-field ${errors.email ? "has-error" : ""}`}>
          <label htmlFor="claim-email">
            Email <span className="guest-required">*</span>
          </label>
          <input
            id="claim-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
            }}
            autoComplete="email"
            disabled={isSubmitting}
            required
          />
          {errors.email && (
            <p className="guest-field-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className={`guest-field ${errors.password ? "has-error" : ""}`}>
          <label htmlFor="claim-password">
            Password <span className="guest-required">*</span>
          </label>
          <div className="guest-password-wrap">
            <input
              id="claim-password"
              type={showPassword ? "text" : "password"}
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
              }}
              autoComplete="new-password"
              disabled={isSubmitting}
              required
            />
            <button
              type="button"
              className="guest-password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              disabled={isSubmitting}
            >
              {showPassword ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {errors.password && (
            <p className="guest-field-error" role="alert">
              {errors.password}
            </p>
          )}
        </div>

        <div className="guest-modal-actions">
          <button
            type="button"
            className="guest-btn-secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Not now
          </button>
          <button type="submit" className="guest-btn-primary" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className="guest-spinner" aria-hidden="true" />
                <span>Validating...</span>
              </>
            ) : (
              "Claim Account"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ClaimAccountModal({ isOpen, displayName = "", onClose }) {
  if (!isOpen) return null;
  return <ClaimAccountModalContent displayName={displayName} onClose={onClose} />;
}
