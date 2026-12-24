import { useMemo, useState } from "react";
import AuthBackground from "../auth/AuthBackground";
import PasswordInput from "../auth/PasswordInput";
import "./SignupPage.css";

const MONTHS = [
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 110 }, (_, idx) => CURRENT_YEAR - idx);
const DAYS = Array.from({ length: 31 }, (_, idx) => idx + 1);

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "#fa777c" };
  if (score === 2) return { score: 2, label: "Fair", color: "#f0b232" };
  if (score === 3) return { score: 3, label: "Good", color: "#5865f2" };
  return { score: 4, label: "Strong", color: "#23a559" };
}

export default function SignupPage({ onNavigate }) {
  const [form, setForm] = useState({
    email: "",
    displayName: "",
    username: "",
    password: "",
    day: "",
    month: "",
    year: "",
    marketingOptIn: true,
    acceptedTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  const go = (path) => {
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== "undefined") {
      window.history.pushState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: "" }));
    }
    if ((key === "day" || key === "month" || key === "year") && errors.dob) {
      setErrors((prev) => ({ ...prev, dob: "" }));
    }
  };

  const validate = () => {
    const next = {};

    const email = form.email.trim();
    if (!email) {
      next.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = "Please enter a valid email address.";
    }

    const username = form.username.trim();
    if (!username) {
      next.username = "Username is required.";
    } else if (!/^[a-zA-Z0-9._]{2,32}$/.test(username)) {
      next.username = "Use 2–32 letters, numbers, underscores, or periods.";
    }

    if (form.displayName.trim().length > 32) {
      next.displayName = "Display name cannot exceed 32 characters.";
    }

    if (!form.password) {
      next.password = "Password is required.";
    } else if (form.password.length < 8) {
      next.password = "Password must be at least 8 characters long.";
    }

    if (!form.day || !form.month || !form.year) {
      next.dob = "Please select your complete date of birth.";
    } else {
      const y = Number(form.year);
      const m = Number(form.month);
      const d = Number(form.day);
      const date = new Date(y, m - 1, d);
      if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
        next.dob = "Please select a valid calendar date.";
      } else {
        const today = new Date();
        let age = today.getFullYear() - y;
        const beforeBirthday =
          today.getMonth() < m - 1 || (today.getMonth() === m - 1 && today.getDate() < d);
        if (beforeBirthday) age -= 1;
        if (age < 13) {
          next.dob = "You must be at least 13 years old to register.";
        }
      }
    }

    if (!form.acceptedTerms) {
      next.acceptedTerms = "Please confirm that you agree to the Terms of Service and Privacy Policy.";
    }

    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatusMessage(null);

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setStatusMessage({
        type: "info",
        text: "Registration form validated! Backend account creation is pending — no account was saved to the database.",
      });
    }, 700);
  };

  return (
    <AuthBackground onNavigate={go}>
      <main className="auth-card signup-card">
        <div className="auth-heading">
          <h1>Create an account</h1>
        </div>

        {statusMessage && (
          <div className={`auth-alert auth-alert--${statusMessage.type}`} role="status">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <div>
              <span>{statusMessage.text}</span>
              <div className="signup-status-actions">
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => go("/verify-email")}
                >
                  Preview email verification screen
                </button>
              </div>
            </div>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className={`auth-field ${errors.email ? "has-error" : ""}`}>
            <label htmlFor="signup-email">
              Email <span className="auth-required">*</span>
            </label>
            <input
              id="signup-email"
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              autoComplete="email"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.email)}
              required
            />
            {errors.email && <p className="auth-field-error" role="alert">{errors.email}</p>}
          </div>

          <div className={`auth-field ${errors.displayName ? "has-error" : ""}`}>
            <label htmlFor="signup-display-name">Display Name</label>
            <input
              id="signup-display-name"
              type="text"
              value={form.displayName}
              onChange={(e) => updateField("displayName", e.target.value)}
              autoComplete="nickname"
              maxLength={32}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.displayName)}
            />
            <p className="auth-field-hint">This is how others see you. You can use special characters and emoji.</p>
            {errors.displayName && <p className="auth-field-error" role="alert">{errors.displayName}</p>}
          </div>

          <div className={`auth-field ${errors.username ? "has-error" : ""}`}>
            <label htmlFor="signup-username">
              Username <span className="auth-required">*</span>
            </label>
            <input
              id="signup-username"
              type="text"
              value={form.username}
              onChange={(e) => updateField("username", e.target.value)}
              autoComplete="username"
              maxLength={32}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.username)}
              required
            />
            {errors.username && <p className="auth-field-error" role="alert">{errors.username}</p>}
          </div>

          <div className={`auth-field ${errors.password ? "has-error" : ""}`}>
            <label htmlFor="signup-password">
              Password <span className="auth-required">*</span>
            </label>
            <PasswordInput
              id="signup-password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              autoComplete="new-password"
              disabled={isSubmitting}
              ariaInvalid={Boolean(errors.password)}
              required
            />
            {form.password && (
              <div className="signup-strength" aria-live="polite">
                <div className="signup-strength-bars">
                  {[1, 2, 3, 4].map((level) => (
                    <span
                      key={level}
                      className="signup-strength-bar"
                      style={{
                        backgroundColor: strength.score >= level ? strength.color : "#3c3e45",
                      }}
                    />
                  ))}
                </div>
                <span style={{ color: strength.color }}>{strength.label}</span>
              </div>
            )}
            {errors.password && <p className="auth-field-error" role="alert">{errors.password}</p>}
          </div>

          <div className={`auth-field ${errors.dob ? "has-error" : ""}`}>
            <label htmlFor="signup-dob-day">
              Date of Birth <span className="auth-required">*</span>
            </label>
            <div className="signup-dob-grid">
              <div className="signup-select-wrap">
                <select
                  id="signup-dob-day"
                  aria-label="Day"
                  value={form.day}
                  onChange={(e) => updateField("day", e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">Day</option>
                  {DAYS.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
                <svg className="signup-select-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              <div className="signup-select-wrap">
                <select
                  id="signup-dob-month"
                  aria-label="Month"
                  value={form.month}
                  onChange={(e) => updateField("month", e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">Month</option>
                  {MONTHS.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <svg className="signup-select-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>

              <div className="signup-select-wrap">
                <select
                  id="signup-dob-year"
                  aria-label="Year"
                  value={form.year}
                  onChange={(e) => updateField("year", e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">Year</option>
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <svg className="signup-select-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
            {errors.dob && <p className="auth-field-error" role="alert">{errors.dob}</p>}
          </div>

          <label className="signup-checkbox">
            <input
              type="checkbox"
              checked={form.marketingOptIn}
              onChange={(e) => updateField("marketingOptIn", e.target.checked)}
              disabled={isSubmitting}
            />
            <span className="signup-checkbox-box" aria-hidden="true">
              {form.marketingOptIn && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
            <span className="signup-checkbox-text">
              (Optional) It&apos;s okay to send me emails with Discord updates, tips and special offers. You can opt out at any time.
            </span>
          </label>

          <label className={`signup-checkbox signup-checkbox--terms ${errors.acceptedTerms ? "has-error" : ""}`}>
            <input
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={(e) => updateField("acceptedTerms", e.target.checked)}
              disabled={isSubmitting}
            />
            <span className="signup-checkbox-box" aria-hidden="true">
              {form.acceptedTerms && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
            <span className="signup-checkbox-text">
              By clicking &lsquo;Create Account&rsquo;, you agree to Discord&apos;s{" "}
              <span className="signup-inline-link">Terms of Service</span> and have read the{" "}
              <span className="signup-inline-link">Privacy Policy</span>.
            </span>
          </label>
          {errors.acceptedTerms && (
            <p className="auth-field-error signup-terms-error" role="alert">
              {errors.acceptedTerms}
            </p>
          )}

          <button type="submit" className="auth-submit signup-submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className="auth-spinner" aria-hidden="true" />
                <span>Creating Account...</span>
              </>
            ) : (
              "Create Account"
            )}
          </button>

          <p className="auth-footer-note">
            <button type="button" className="auth-link" onClick={() => go("/login")}>
              Already have an account? Log in
            </button>
          </p>
        </form>
      </main>
    </AuthBackground>
  );
}
