import { useEffect, useState } from "react";
import "./GuestUI.css";

function GuestModalContent({ initialDisplayName = "", onClose, onContinue }) {
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape" && !isLoading) onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [isLoading, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    const trimmed = displayName.trim();

    if (!trimmed) {
      next.displayName = "Please enter a display name.";
    } else if (trimmed.length < 2) {
      next.displayName = "Display name must be at least 2 characters.";
    } else if (trimmed.length > 32) {
      next.displayName = "Display name must be 32 characters or fewer.";
    }

    if (!acceptedTerms) {
      next.acceptedTerms = "Please accept the Terms of Service and Privacy Policy to continue.";
    }

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setIsLoading(true);
    window.setTimeout(() => {
      setIsLoading(false);
      onContinue(trimmed);
    }, 550);
  };

  return (
    <div
      className="guest-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isLoading) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="guest-modal-title"
    >
      <form className="guest-modal" onSubmit={handleSubmit} noValidate>
        <button
          type="button"
          className="guest-modal-close"
          onClick={onClose}
          disabled={isLoading}
          aria-label="Close modal"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className="guest-modal-badge" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>

        <h2 id="guest-modal-title">What should everyone call you?</h2>
        <p className="guest-modal-subtitle">
          Try the frontend workspace as a guest preview &mdash; no database account or authentication is created yet.
        </p>

        <div className={`guest-field ${errors.displayName ? "has-error" : ""}`}>
          <label htmlFor="guest-display-name">
            Display Name <span className="guest-required">*</span>
          </label>
          <input
            id="guest-display-name"
            type="text"
            placeholder="e.g. PixelExplorer"
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value);
              if (errors.displayName) setErrors((prev) => ({ ...prev, displayName: "" }));
            }}
            maxLength={32}
            disabled={isLoading}
            autoFocus
            required
          />
          {errors.displayName && (
            <p className="guest-field-error" role="alert">
              {errors.displayName}
            </p>
          )}
        </div>

        <label className={`guest-checkbox ${errors.acceptedTerms ? "has-error" : ""}`}>
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => {
              setAcceptedTerms(e.target.checked);
              if (errors.acceptedTerms) setErrors((prev) => ({ ...prev, acceptedTerms: "" }));
            }}
            disabled={isLoading}
          />
          <span className="guest-checkbox-box" aria-hidden="true">
            {acceptedTerms && (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </span>
          <span>
            I acknowledge Discord&apos;s <span className="guest-link-text">Terms of Service</span> and{" "}
            <span className="guest-link-text">Privacy Policy</span>.
          </span>
        </label>
        {errors.acceptedTerms && (
          <p className="guest-field-error guest-terms-error" role="alert">
            {errors.acceptedTerms}
          </p>
        )}

        <div className="guest-modal-actions">
          <button
            type="button"
            className="guest-btn-secondary"
            onClick={onClose}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button type="submit" className="guest-btn-primary" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="guest-spinner" aria-hidden="true" />
                <span>Entering preview...</span>
              </>
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function GuestModal({
  isOpen,
  initialDisplayName = "",
  onClose,
  onContinue,
}) {
  if (!isOpen) return null;
  return (
    <GuestModalContent
      key={initialDisplayName}
      initialDisplayName={initialDisplayName}
      onClose={onClose}
      onContinue={onContinue}
    />
  );
}
