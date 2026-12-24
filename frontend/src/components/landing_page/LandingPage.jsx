import { useEffect, useRef, useState } from "react";
import "./LandingPage.css";
import LandingImg from "../../assets/Dashboard_assets/DashBoard_Main.webp";
import discordLogo from "../../assets/Dashboard_assets/Landing_Logo.svg";
import bottomCharacters from "../../assets/Dashboard_assets/DashBoard_Bottom.png";
import bottomWumpus from "../../assets/Dashboard_assets/DashBoard_Bottom_2.png";
import bottomLeaf from "../../assets/Dashboard_assets/DashBoard_Bottom_Leaf.webp";
import infoVid1 from "../../assets/Dashboard_assets/InfoVid.mp4";
import infoVid2 from "../../assets/Dashboard_assets/InfoVid2.mp4";
import infoVid3 from "../../assets/Dashboard_assets/InfoVid3.mp4";
import infoVid4 from "../../assets/Dashboard_assets/InfoVid4.mp4";
import infoVid5 from "../../assets/Dashboard_assets/InfoVid5.mp4";

const FEATURE_SECTIONS = [
  {
    id: "feature-chats",
    title: "MAKE YOUR GROUP CHATS MORE FUN",
    description:
      "Use custom emoji, stickers, soundboard effects and more to add your personality to your voice, video, or text chat. Set your avatar and a custom status, and write your own profile to show up in chat your way.",
    video: infoVid2,
    theme: "violet",
    reverse: false,
    accent: "wumpus",
  },
  {
    id: "feature-stream",
    title: "STREAM LIKE YOU'RE IN THE SAME ROOM",
    description:
      "High quality and low latency streaming makes it feel like you're hanging out on the couch with friends while playing a game, watching shows, looking at photos, or idk doing homework or something.",
    video: infoVid1,
    theme: "emerald",
    reverse: true,
  },
  {
    id: "feature-hangout",
    title: "SEE WHO'S AROUND TO CHILL",
    description:
      "See who's around, playing games, or just hanging out. For supported games, you can see what modes or characters your friends are playing and directly join up.",
    video: infoVid3,
    theme: "magenta",
    reverse: false,
  },
  {
    id: "feature-activities",
    title: "ALWAYS HAVE SOMETHING TO DO TOGETHER",
    description:
      "Watch videos, play built-in games, listen to music, or just scroll together and spam memes. Seamlessly text, call, video chat, and play games, all in one group chat.",
    video: infoVid4,
    theme: "teal",
    reverse: true,
    accent: "leaf",
  },
  {
    id: "feature-devices",
    title: "WHEREVER YOU GAME, HANG OUT HERE",
    description:
      "On your PC, phone, or console, you can still hang out on Discord. Easily switch between devices and use tools to manage multiple group chats with friends.",
    video: infoVid5,
    theme: "cobalt",
    reverse: false,
  },
];

const MARQUEE_WORDS = ["PLAY", "CHAT", "HANG OUT", "STREAM", "TALK"];

const FOOTER_COLUMNS = [
  {
    heading: "Product",
    links: ["Download", "Nitro", "Status", "App Directory"],
  },
  {
    heading: "Company",
    links: ["About", "Jobs", "Brand", "Newsroom"],
  },
  {
    heading: "Resources",
    links: ["College", "Support", "Safety", "Blog", "StreamKit", "Creators", "Community", "Developers", "Quests"],
  },
  {
    heading: "Policies",
    links: ["Terms", "Privacy", "Cookie Settings", "Guidelines", "Acknowledgements", "Licenses", "Company Information"],
  },
];

const LANGUAGES = [
  "English",
  "English (UK)",
  "Español",
  "Français",
  "Deutsch",
  "日本語",
  "한국어",
  "Português do Brasil",
];

const NAV_ITEMS = [
  { label: "Download", href: "#download" },
  { label: "Nitro", href: "#features" },
  { label: "Discover", href: "#discover" },
  {
    label: "Safety",
    dropdown: [
      { label: "Safety Center", desc: "Learn how we keep communities safe", href: "#features" },
      { label: "Family Center", desc: "Tools for parents and guardians", href: "#features" },
      { label: "Privacy Hub", desc: "Understand how your data is handled", href: "#features" },
      { label: "Transparency Reports", desc: "Regular safety enforcement updates", href: "#features" },
    ],
  },
  {
    label: "Quests",
    dropdown: [
      { label: "About Quests", desc: "Earn rewards playing games you love", href: "#discover" },
      { label: "Advertising", desc: "Connect with gaming communities", href: "#discover" },
    ],
  },
  {
    label: "Support",
    dropdown: [
      { label: "Help Center", desc: "Guides, troubleshooting, and FAQs", href: "#footer" },
      { label: "Feedback", desc: "Share ideas for the clone frontend", href: "#footer" },
      { label: "Status", desc: "Service health (pending backend)", href: "#footer" },
    ],
  },
  {
    label: "Blog",
    dropdown: [
      { label: "Engineering", desc: "Behind the scenes of Discord tech", href: "#features" },
      { label: "Community", desc: "Stories from hangouts worldwide", href: "#features" },
      { label: "Product News", desc: "Latest updates and launches", href: "#features" },
    ],
  },
  {
    label: "Developers",
    dropdown: [
      { label: "Developer Portal", desc: "Build bots, apps, and activities", href: "#discover" },
      { label: "Documentation", desc: "Guides and API references", href: "#discover" },
    ],
  },
  { label: "Careers", href: "#footer" },
];

const STARS = [
  { top: "8%", left: "6%", size: 4, delay: "0s", type: "square" },
  { top: "14%", left: "22%", size: 5, delay: "0.8s", type: "plus" },
  { top: "11%", left: "44%", size: 3, delay: "1.4s", type: "dot" },
  { top: "19%", left: "68%", size: 4, delay: "0.4s", type: "square" },
  { top: "9%", left: "86%", size: 6, delay: "1.9s", type: "plus" },
  { top: "32%", left: "12%", size: 3, delay: "1.1s", type: "dot" },
  { top: "38%", left: "34%", size: 5, delay: "0.3s", type: "diamond" },
  { top: "28%", left: "58%", size: 4, delay: "2.1s", type: "dot" },
  { top: "45%", left: "92%", size: 5, delay: "0.6s", type: "square" },
  { top: "56%", left: "4%", size: 6, delay: "1.7s", type: "plus" },
  { top: "64%", left: "28%", size: 3, delay: "0.9s", type: "dot" },
  { top: "71%", left: "52%", size: 4, delay: "1.5s", type: "diamond" },
  { top: "68%", left: "78%", size: 5, delay: "0.2s", type: "plus" },
  { top: "84%", left: "16%", size: 4, delay: "1.2s", type: "square" },
  { top: "88%", left: "42%", size: 3, delay: "0.5s", type: "dot" },
  { top: "82%", left: "89%", size: 4, delay: "2.0s", type: "diamond" },
  { top: "24%", left: "95%", size: 3, delay: "1.3s", type: "dot" },
  { top: "51%", left: "48%", size: 3, delay: "0.7s", type: "dot" },
  { top: "76%", left: "63%", size: 6, delay: "2.3s", type: "square" },
  { top: "41%", left: "76%", size: 3, delay: "1.6s", type: "dot" },
];

const LandingPage = ({ onNavigate, onOpenGuestModal }) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [displayName, setDisplayName] = useState("");
  const [displayNameError, setDisplayNameError] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState("");
  const [language, setLanguage] = useState("English");
  const navRef = useRef(null);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const onScroll = () => setScrolled(el.scrollTop > 24);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (path) => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    if (onNavigate) {
      onNavigate(path);
    } else if (typeof window !== "undefined") {
      window.history.pushState({}, "", path);
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  const scrollToSection = (href) => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
    if (!href || !href.startsWith("#")) return;
    const target = scrollContainerRef.current?.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOpenGuest = (prefillName = "") => {
    if (onOpenGuestModal) {
      onOpenGuestModal(prefillName);
    } else {
      go("/channels/@me");
    }
  };

  const handleHeroNameSubmit = (e) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (!trimmed) {
      setDisplayNameError("Please enter a display name to continue.");
      return;
    }
    if (trimmed.length < 2) {
      setDisplayNameError("Display name must be at least 2 characters.");
      return;
    }
    setDisplayNameError("");
    handleOpenGuest(trimmed);
  };

  const handleDownloadClick = () => {
    setDownloadNotice("Desktop installers aren't hosted in this clone yet — try opening Discord in your browser!");
    window.setTimeout(() => setDownloadNotice(""), 4500);
  };

  return (
    <div className="landing-page" ref={scrollContainerRef}>
      {/* Background atmospheric glow + floating blurred elements */}
      <div className="landing-bg-layer" aria-hidden="true">
        <div className="landing-glow landing-glow--one" />
        <div className="landing-glow landing-glow--two" />
        <div className="landing-glow landing-glow--three" />

        {/* Blurred floating 3D-inspired decorative accents */}
        <div className="landing-float-shape landing-float--crown">
          <svg viewBox="0 0 120 100" fill="none">
            <path
              d="M14 78L6 30L36 48L60 14L84 48L114 30L106 78H14Z"
              fill="url(#lp-crown-grad)"
            />
            <rect x="14" y="80" width="92" height="12" rx="6" fill="#ff7eb6" />
            <circle cx="60" cy="12" r="7" fill="#ffd6f6" />
            <circle cx="8" cy="26" r="6" fill="#ff9fd1" />
            <circle cx="112" cy="26" r="6" fill="#b4d2ff" />
            <defs>
              <linearGradient id="lp-crown-grad" x1="6" y1="14" x2="114" y2="80" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f5c6ff" />
                <stop offset="0.5" stopColor="#a968ff" />
                <stop offset="1" stopColor="#4f46e5" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="landing-float-shape landing-float--trophy">
          <svg viewBox="0 0 120 120" fill="none">
            <path d="M32 22H88V52C88 70 76 82 60 82C44 82 32 70 32 52V22Z" fill="url(#lp-trophy-grad)" />
            <path d="M32 32H18C18 50 24 58 34 60" stroke="#c7d2fe" strokeWidth="8" strokeLinecap="round" />
            <path d="M88 32H102C102 50 96 58 86 60" stroke="#c7d2fe" strokeWidth="8" strokeLinecap="round" />
            <rect x="52" y="80" width="16" height="18" rx="4" fill="#93a5ff" />
            <rect x="36" y="96" width="48" height="12" rx="6" fill="#7c8dff" />
            <defs>
              <linearGradient id="lp-trophy-grad" x1="32" y1="22" x2="88" y2="82" gradientUnits="userSpaceOnUse">
                <stop stopColor="#e0e7ff" />
                <stop offset="0.55" stopColor="#818cf8" />
                <stop offset="1" stopColor="#4338ca" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="landing-float-shape landing-float--gem">
          <svg viewBox="0 0 90 90" fill="none">
            <polygon points="45,6 78,28 70,74 45,86 20,74 12,28" fill="url(#lp-gem-grad)" />
            <polygon points="45,6 78,28 45,42 12,28" fill="rgba(255,255,255,0.28)" />
            <defs>
              <linearGradient id="lp-gem-grad" x1="12" y1="6" x2="78" y2="86" gradientUnits="userSpaceOnUse">
                <stop stopColor="#7dd3fc" />
                <stop offset="0.5" stopColor="#6366f1" />
                <stop offset="1" stopColor="#3b0764" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="landing-float-shape landing-float--orb" />

        {STARS.map((star, idx) => (
          <span
            key={idx}
            className={`landing-star landing-star--${star.type}`}
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size * 2}px`,
              height: `${star.size * 2}px`,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>

      {/* ================= NAVBAR ================= */}
      <header className={`landing-header ${scrolled ? "is-scrolled" : ""}`}>
        <nav className="landing-navbar" ref={navRef} aria-label="Primary navigation">
          <button
            type="button"
            className="landing-logo"
            onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Discord Home"
          >
            <img src={discordLogo} alt="Discord" />
          </button>

          <ul className="landing-nav-links">
            {NAV_ITEMS.map((item) => {
              const hasDropdown = Boolean(item.dropdown);
              const isOpen = openDropdown === item.label;
              return (
                <li
                  key={item.label}
                  className="landing-nav-item"
                  onMouseEnter={() => hasDropdown && setOpenDropdown(item.label)}
                  onMouseLeave={() => hasDropdown && setOpenDropdown(null)}
                >
                  {hasDropdown ? (
                    <>
                      <button
                        type="button"
                        className={`landing-nav-trigger ${isOpen ? "is-open" : ""}`}
                        aria-expanded={isOpen}
                        aria-haspopup="true"
                        onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                      >
                        <span>{item.label}</span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>
                      {isOpen && (
                        <div className="landing-dropdown" role="menu">
                          <div className="landing-dropdown-inner">
                            {item.dropdown.map((sub) => (
                              <button
                                key={sub.label}
                                type="button"
                                className="landing-dropdown-item"
                                role="menuitem"
                                onClick={() => scrollToSection(sub.href)}
                              >
                                <span className="landing-dropdown-title">{sub.label}</span>
                                <span className="landing-dropdown-desc">{sub.desc}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <button
                      type="button"
                      className="landing-nav-trigger"
                      onClick={() => scrollToSection(item.href)}
                    >
                      <span>{item.label}</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="landing-login-btn"
              onClick={() => go("/login")}
            >
              Log In
            </button>

            <button
              type="button"
              className="landing-mobile-toggle"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div
          className="landing-mobile-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <aside className="landing-mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="landing-mobile-drawer-header">
              <img src={discordLogo} alt="Discord" />
              <button
                type="button"
                className="landing-mobile-close"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="landing-mobile-links">
              {NAV_ITEMS.map((item) => {
                const hasDropdown = Boolean(item.dropdown);
                const expanded = mobileExpanded === item.label;
                return (
                  <div key={item.label} className="landing-mobile-item">
                    <button
                      type="button"
                      className="landing-mobile-link"
                      onClick={() => {
                        if (hasDropdown) {
                          setMobileExpanded(expanded ? null : item.label);
                        } else {
                          scrollToSection(item.href);
                        }
                      }}
                    >
                      <span>{item.label}</span>
                      {hasDropdown && (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          style={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 0.2s ease" }}
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      )}
                    </button>
                    {hasDropdown && expanded && (
                      <div className="landing-mobile-sublinks">
                        {item.dropdown.map((sub) => (
                          <button
                            key={sub.label}
                            type="button"
                            onClick={() => scrollToSection(sub.href)}
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="landing-mobile-drawer-footer">
              <button
                type="button"
                className="landing-browser-btn landing-mobile-cta"
                onClick={() => handleOpenGuest("")}
              >
                Open Discord in your browser
              </button>
              <button
                type="button"
                className="landing-login-btn landing-mobile-login"
                onClick={() => go("/login")}
              >
                Log In
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ================= HERO SECTION ================= */}
      <main>
        <section className="landing-hero" id="download">
          <div className="hero-content">
            <h1>
              GROUP CHAT
              <br />
              THAT&apos;S ALL
              <br />
              FUN &amp; GAMES
            </h1>

            <p>
              Discord is great for playing games and chilling with friends, or
              even building a worldwide community. Customise your own space to
              talk, play, and hang out.
            </p>
          </div>

          <div className="hero-image">
            <img src={LandingImg} alt="Discord desktop and mobile chat illustration with Wumpus and friends" />
          </div>
        </section>

        {/* Display Name quick-entry bar (matches Discord current landing page) */}
        <section className="landing-hero-entry" aria-label="Get started">
          <form className="landing-name-bar" onSubmit={handleHeroNameSubmit} noValidate>
            <input
              type="text"
              placeholder="Enter a Display Name"
              aria-label="Enter a Display Name"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (displayNameError) setDisplayNameError("");
              }}
              maxLength={32}
            />
            <button
              type="submit"
              className="landing-name-submit"
              aria-label="Continue with display name"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </form>

          {displayNameError && (
            <p className="landing-entry-error" role="alert">
              {displayNameError}
            </p>
          )}

          <p className="landing-entry-terms">
            By registering, you agree to Discord&apos;s{" "}
            <button type="button" onClick={() => go("/register")}>
              Terms of Service
            </button>{" "}
            and{" "}
            <button type="button" onClick={() => go("/register")}>
              Privacy Policy
            </button>
            .
          </p>

          <div className="landing-actions">
            <button
              type="button"
              className="landing-download-btn"
              onClick={handleDownloadClick}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download for Desktop</span>
            </button>

            <button
              type="button"
              className="landing-browser-btn"
              onClick={() => handleOpenGuest(displayName.trim())}
            >
              <span>Open Discord in your browser</span>
            </button>
          </div>

          {downloadNotice && (
            <div className="landing-download-toast" role="status">
              {downloadNotice}
            </div>
          )}
        </section>

        {/* ================= FEATURE VIDEO SECTIONS ================= */}
        <section className="landing-features" id="features" aria-label="Discord features">
          {FEATURE_SECTIONS.map((feature, index) => (
            <div key={feature.id}>
              <article
                className={`landing-feature-card landing-feature-card--${feature.theme} ${
                  feature.reverse ? "is-reverse" : ""
                }`}
                id={feature.id}
              >
                {feature.accent === "wumpus" && (
                  <img
                    src={bottomWumpus}
                    alt=""
                    aria-hidden="true"
                    className="landing-card-wumpus"
                  />
                )}
                {feature.accent === "leaf" && (
                  <img
                    src={bottomLeaf}
                    alt=""
                    aria-hidden="true"
                    className="landing-card-leaf"
                  />
                )}

                <div className="landing-feature-media">
                  <div className="landing-feature-video-frame">
                    <video
                      src={feature.video}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      aria-label={feature.title}
                    />
                  </div>
                </div>

                <div className="landing-feature-copy">
                  <h2>{feature.title}</h2>
                  <p>{feature.description}</p>
                </div>
              </article>

              {index === 1 && (
                <div className="landing-marquee" aria-hidden="true">
                  <div className="landing-marquee-track">
                    {[...MARQUEE_WORDS, ...MARQUEE_WORDS, ...MARQUEE_WORDS].map((word, idx) => (
                      <span key={idx} className="landing-marquee-item">
                        <span>{word}</span>
                        <svg width="26" height="20" viewBox="0 0 32 24" fill="currentColor">
                          <path d="M27.1 2.02A26.7 26.7 0 0 0 20.6 0a18.2 18.2 0 0 0-.84 1.72 24.7 24.7 0 0 0-7.48 0A17.8 17.8 0 0 0 11.4 0a26.6 26.6 0 0 0-6.51 2.03C.77 8.18-.35 14.17.21 20.08a26.9 26.9 0 0 0 7.98 4.02c.64-.88 1.21-1.81 1.7-2.79-.94-.35-1.83-.79-2.68-1.3.22-.16.44-.33.65-.51a19.2 19.2 0 0 0 16.29 0c.21.18.43.35.65.51-.85.51-1.75.95-2.69 1.3.49.98 1.06 1.91 1.7 2.79a26.8 26.8 0 0 0 7.99-4.02c.65-6.85-1.12-12.78-4.7-18.06ZM10.7 16.46c-1.56 0-2.85-1.43-2.85-3.18s1.25-3.19 2.85-3.19 2.87 1.44 2.85 3.19c0 1.75-1.26 3.18-2.85 3.18Zm10.58 0c-1.56 0-2.85-1.43-2.85-3.18s1.25-3.19 2.85-3.19 2.87 1.44 2.85 3.19c0 1.75-1.25 3.18-2.85 3.18Z" />
                        </svg>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* ================= BOTTOM CTA ================= */}
        <section className="landing-bottom-cta" id="discover">
          <h2>YOU CAN&apos;T SCROLL ANYMORE.<br />BETTER GO CHAT.</h2>

          <div className="landing-bottom-cta-buttons">
            <button
              type="button"
              className="landing-download-btn"
              onClick={handleDownloadClick}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Download for Desktop</span>
            </button>

            <button
              type="button"
              className="landing-browser-btn"
              onClick={() => handleOpenGuest(displayName.trim())}
            >
              <span>Open Discord in your browser</span>
            </button>
          </div>

          <div className="landing-bottom-art">
            <img
              src={bottomCharacters}
              alt="Discord characters hanging out together"
              className="landing-bottom-characters"
            />
          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}
      <footer className="landing-footer" id="footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <button
              type="button"
              className="landing-footer-logo"
              onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
            >
              <img src={discordLogo} alt="Discord" />
            </button>

            <label className="landing-language-picker">
              <span className="sr-only">Language</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Select language"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </label>

            <div className="landing-footer-social">
              <span>Social</span>
              <div className="landing-social-icons">
                <a href="#footer" onClick={(e) => e.preventDefault()} aria-label="X (Twitter)">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2H21.5l-7.11 8.126L22.75 22h-6.54l-5.12-6.695L5.23 22H1.97l7.6-8.69L1.5 2h6.71l4.63 6.122L18.244 2Zm-1.14 18h1.8L7.23 3.89H5.3L17.104 20Z" /></svg>
                </a>
                <a href="#footer" onClick={(e) => e.preventDefault()} aria-label="Instagram">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                </a>
                <a href="#footer" onClick={(e) => e.preventDefault()} aria-label="YouTube">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M21.8 8.001a2.75 2.75 0 0 0-1.94-1.95C18.15 5.6 12 5.6 12 5.6s-6.15 0-7.86.45A2.75 2.75 0 0 0 2.2 8C1.75 9.72 1.75 12 1.75 12s0 2.28.45 4a2.75 2.75 0 0 0 1.94 1.95c1.71.45 7.86.45 7.86.45s6.15 0 7.86-.45a2.75 2.75 0 0 0 1.94-1.95c.45-1.72.45-4 .45-4s0-2.28-.45-4ZM10 15.05v-6.1L15.2 12 10 15.05Z" /></svg>
                </a>
                <a href="#footer" onClick={(e) => e.preventDefault()} aria-label="TikTok">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16.5 3c.35 2.02 1.77 3.63 3.75 4.02v2.93a6.77 6.77 0 0 1-3.75-1.2v6.1a5.85 5.85 0 1 1-5.85-5.85c.36 0 .71.03 1.05.1v3.01a2.93 2.93 0 1 0 1.88 2.74V3h2.92Z" /></svg>
                </a>
              </div>
            </div>
          </div>

          <div className="landing-footer-columns">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading} className="landing-footer-col">
                <h3>{col.heading}</h3>
                <ul>
                  {col.links.map((label) => (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() => {
                          if (label === "Download") scrollToSection("#download");
                          else if (label === "Nitro" || label === "Quests") scrollToSection("#features");
                          else go("/register");
                        }}
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="landing-footer-divider" />

        <div className="landing-footer-bottom">
          <p className="landing-footer-note">
            Discord Clone UI &mdash; Frontend preview ({language}). Authentication &amp; backend integration pending.
          </p>
          <button
            type="button"
            className="landing-footer-signup"
            onClick={() => go("/register")}
          >
            Sign Up
          </button>
        </div>

        <div className="landing-footer-wordmark" aria-hidden="true">
          <span>Discord</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
