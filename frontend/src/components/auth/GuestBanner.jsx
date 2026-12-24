import "./GuestUI.css";

export default function GuestBanner({ displayName, onClaimAccount, onExitGuest }) {
  return (
    <div className="guest-banner" role="region" aria-label="Guest preview notice">
      <div className="guest-banner-copy">
        <span className="guest-banner-pill">Guest Preview</span>
        <span>
          Browsing as <strong>{displayName}</strong> (frontend-only session). Save your spot when authentication is connected.
        </span>
      </div>
      <div className="guest-banner-actions">
        <button type="button" className="guest-banner-claim" onClick={onClaimAccount}>
          Claim your account
        </button>
        <button type="button" className="guest-banner-exit" onClick={onExitGuest}>
          Sign in
        </button>
      </div>
    </div>
  );
}
