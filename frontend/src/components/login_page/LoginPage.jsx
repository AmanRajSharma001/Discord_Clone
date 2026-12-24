import { useState } from "react";
import AuthBackground from "../auth/AuthBackground";
import PasswordInput from "../auth/PasswordInput";
import "./LoginPage.css";

// Decorative, clearly non-functional matrix pattern (not a real Discord QR code)
const DECORATIVE_MATRIX = [
  "111011011",
  "101100101",
  "111011111",
  "010101010",
  "110101101",
  "001010100",
  "111010111",
  "101110101",
  "111001111",
];

const LoginPage = ({ onNavigate }) => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);
  const [passkeyNotice, setPasskeyNotice] = useState(false);

  const go = (path) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== "undefined") {
      window.history.pushState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmed = identifier.trim();

    if (!trimmed) {
      nextErrors.identifier = "Email or phone number is required.";
    } else {
      const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
      const looksLikePhone = /^\+?[\d\s\-()]{7,18}$/.test(trimmed);
      if (!looksLikeEmail && !looksLikePhone) {
        nextErrors.identifier = "Enter a valid email address or phone number.";
      }
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    return nextErrors;
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setStatusMessage(null);
    setPasskeyNotice(false);

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsLoading(true);
    // Simulate short UI transition while clearly reporting backend auth is pending
    window.setTimeout(() => {
      setIsLoading(false);
      setStatusMessage({
        type: "info",
        text: "Login UI validated! Authentication backend integration is pending — no session was created.",
      });
    }, 650);
  };

  return (
    <AuthBackground onNavigate={go}>
      <main className="auth-card auth-card--wide login-card">
        {/* Left Section: Credentials form */}
        <section className="login-left" aria-label="Log in form">
          <div className="auth-heading">
            <h1>Welcome back!</h1>
            <p>We&apos;re so excited to see you again!</p>
          </div>

          {statusMessage && (
            <div className={`auth-alert auth-alert--${statusMessage.type}`} role="status">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>{statusMessage.text}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleLogin} noValidate>
            <div className={`auth-field ${errors.identifier ? "has-error" : ""}`}>
              <label htmlFor="login-email">
                Email or Phone Number <span className="auth-required">*</span>
              </label>
              <input
                id="login-email"
                type="text"
                inputMode="email"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (errors.identifier) setErrors((prev) => ({ ...prev, identifier: "" }));
                }}
                autoComplete="username"
                disabled={isLoading}
                aria-invalid={Boolean(errors.identifier)}
                aria-describedby={errors.identifier ? "login-email-error" : undefined}
                required
              />
              {errors.identifier && (
                <p id="login-email-error" className="auth-field-error" role="alert">
                  {errors.identifier}
                </p>
              )}
            </div>

            <div className={`auth-field ${errors.password ? "has-error" : ""}`}>
              <label htmlFor="login-password">
                Password <span className="auth-required">*</span>
              </label>
              <PasswordInput
                id="login-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: "" }));
                }}
                autoComplete="current-password"
                disabled={isLoading}
                ariaInvalid={Boolean(errors.password)}
                ariaDescribedBy={errors.password ? "login-password-error" : undefined}
                required
              />
              {errors.password && (
                <p id="login-password-error" className="auth-field-error" role="alert">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="button"
              className="auth-link login-forgot"
              onClick={() => go("/forgot-password")}
            >
              Forgot your password?
            </button>

            <button type="submit" className="auth-submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="auth-spinner" aria-hidden="true" />
                  <span>Logging In...</span>
                </>
              ) : (
                "Log In"
              )}
            </button>

            <p className="auth-footer-note">
              Need an account?{" "}
              <button type="button" className="auth-link" onClick={() => go("/register")}>
                Register
              </button>
            </p>
          </form>
        </section>

        {/* Right Section: Non-functional QR & Passkey Placeholders */}
        <aside className="login-right" aria-label="QR code login placeholder">
          <div
            className="login-qr-box"
            role="img"
            aria-label="Non-functional QR code login placeholder"
          >
            <div className="login-qr-pattern" aria-hidden="true">
              {DECORATIVE_MATRIX.map((row, rIdx) =>
                row.split("").map((cell, cIdx) => (
                  <span
                    key={`${rIdx}-${cIdx}`}
                    className={cell === "1" ? "qr-cell is-dark" : "qr-cell"}
                  />
                ))
              )}
              <div className="login-qr-badge">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                  <path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3v1h-3z" />
                </svg>
              </div>
            </div>
            <span className="login-qr-tag">NON-FUNCTIONAL DEMO</span>
          </div>

          <h2>Log in with QR Code</h2>
          <p>
            Placeholder preview only &mdash; mobile QR authentication is not connected to Discord or a backend service yet.
          </p>

          <button
            type="button"
            className="auth-link login-passkey"
            onClick={() => setPasskeyNotice((prev) => !prev)}
          >
            Or sign in with a passkey
          </button>

          {passkeyNotice && (
            <p className="login-passkey-notice" role="status">
              Passkey sign-in requires WebAuthn backend integration (pending).
            </p>
          )}
        </aside>
      </main>
    </AuthBackground>
  );
};

export default LoginPage;
