import discordLogo from "../../assets/Dashboard_assets/Landing_Logo.svg";
import "./AuthStyles.css";

const AUTH_PARTICLES = [
  { top: "9%", left: "14%", size: 5, type: "square", delay: "0s" },
  { top: "17%", left: "26%", size: 4, type: "dot", delay: "0.7s" },
  { top: "13%", left: "51%", size: 6, type: "square", delay: "1.2s" },
  { top: "11%", left: "71%", size: 4, type: "dot", delay: "0.4s" },
  { top: "21%", left: "86%", size: 7, type: "plus", delay: "1.8s" },
  { top: "30%", left: "8%", size: 4, type: "dot", delay: "1.5s" },
  { top: "38%", left: "21%", size: 6, type: "square", delay: "0.9s" },
  { top: "33%", left: "77%", size: 5, type: "square", delay: "2.1s" },
  { top: "48%", left: "93%", size: 7, type: "plus", delay: "0.6s" },
  { top: "59%", left: "19%", size: 6, type: "square", delay: "1.3s" },
  { top: "68%", left: "8%", size: 4, type: "dot", delay: "0.2s" },
  { top: "73%", left: "73%", size: 8, type: "plus", delay: "1.6s" },
  { top: "82%", left: "17%", size: 7, type: "plus", delay: "0.5s" },
  { top: "88%", left: "34%", size: 5, type: "square", delay: "1.1s" },
  { top: "84%", left: "63%", size: 4, type: "dot", delay: "2.3s" },
  { top: "91%", left: "85%", size: 6, type: "square", delay: "0.8s" },
  { top: "44%", left: "4%", size: 4, type: "dot", delay: "1.9s" },
  { top: "62%", left: "88%", size: 5, type: "square", delay: "0.3s" },
  { top: "25%", left: "60%", size: 5, type: "diamond", delay: "1.4s" },
  { top: "79%", left: "47%", size: 4, type: "dot", delay: "1.0s" },
];

export default function AuthBackground({ children, onNavigate, className = "" }) {
  const handleLogoClick = () => {
    if (onNavigate) {
      onNavigate("/");
    } else if (typeof window !== "undefined") {
      window.history.pushState({}, "", "/");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  return (
    <div className={`auth-page ${className}`.trim()}>
      <div className="auth-bg-decor" aria-hidden="true">
        <div className="auth-glow auth-glow--purple" />
        <div className="auth-glow auth-glow--blue" />

        {/* Potion flask (top-center-left) */}
        <div className="auth-float auth-float--potion">
          <svg viewBox="0 0 120 140" fill="none">
            <rect x="44" y="10" width="32" height="14" rx="5" fill="#9ca3ff" />
            <path d="M48 24H72V50L100 98C106 109 98 124 85 124H35C22 124 14 109 20 98L48 50V24Z" fill="url(#auth-potion-body)" />
            <path d="M31 86C44 78 76 78 89 86L95 97C99 106 93 116 83 116H37C27 116 21 106 25 97L31 86Z" fill="url(#auth-potion-liquid)" opacity="0.88" />
            <defs>
              <linearGradient id="auth-potion-body" x1="20" y1="24" x2="100" y2="124" gradientUnits="userSpaceOnUse">
                <stop stopColor="rgba(167, 139, 250, 0.55)" />
                <stop offset="1" stopColor="rgba(49, 46, 129, 0.8)" />
              </linearGradient>
              <linearGradient id="auth-potion-liquid" x1="25" y1="82" x2="95" y2="116" gradientUnits="userSpaceOnUse">
                <stop stopColor="#c084fc" />
                <stop offset="1" stopColor="#4f46e5" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Glossy coin (left) */}
        <div className="auth-float auth-float--coin">
          <svg viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="46" fill="url(#auth-coin-outer)" />
            <circle cx="60" cy="60" r="34" fill="url(#auth-coin-inner)" stroke="rgba(255,255,255,0.28)" strokeWidth="4" />
            <circle cx="48" cy="46" r="12" fill="rgba(255,255,255,0.24)" />
            <defs>
              <linearGradient id="auth-coin-outer" x1="14" y1="14" x2="106" y2="106" gradientUnits="userSpaceOnUse">
                <stop stopColor="#d8b4fe" />
                <stop offset="0.5" stopColor="#6366f1" />
                <stop offset="1" stopColor="#1e1b4b" />
              </linearGradient>
              <linearGradient id="auth-coin-inner" x1="26" y1="26" x2="94" y2="94" gradientUnits="userSpaceOnUse">
                <stop stopColor="#818cf8" />
                <stop offset="1" stopColor="#312e81" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Crystal gem (right) */}
        <div className="auth-float auth-float--gem">
          <svg viewBox="0 0 120 130" fill="none">
            <polygon points="60,8 102,42 90,104 60,122 30,104 18,42" fill="url(#auth-gem-outer)" />
            <polygon points="60,8 102,42 60,64 18,42" fill="rgba(224,231,255,0.34)" />
            <polygon points="60,64 102,42 90,104 60,122" fill="rgba(59,130,246,0.36)" />
            <defs>
              <linearGradient id="auth-gem-outer" x1="18" y1="8" x2="102" y2="122" gradientUnits="userSpaceOnUse">
                <stop stopColor="#93c5fd" />
                <stop offset="0.45" stopColor="#6366f1" />
                <stop offset="1" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {AUTH_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`auth-particle auth-particle--${p.type}`}
            style={{
              top: p.top,
              left: p.left,
              width: `${p.size * 2}px`,
              height: `${p.size * 2}px`,
              animationDelay: p.delay,
            }}
          />
        ))}
      </div>

      <button
        type="button"
        className="auth-logo"
        onClick={handleLogoClick}
        aria-label="Go to Discord landing page"
      >
        <img src={discordLogo} alt="Discord" />
      </button>

      <div className="auth-stage">{children}</div>
    </div>
  );
}
