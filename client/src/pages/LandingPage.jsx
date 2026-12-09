import { useEffect, useRef, useState } from "react";
import {
  BrandMark,
  BudgetIcon,
  CheckIcon,
  InsightsIcon,
  ReportsIcon,
  StatementsIcon,
} from "../components/Icons";
import "./LandingPage.css";

const TAGLINE_WORDS = [
  "Built",
  "for",
  "financial",
  "clarity",
  "instead",
  "of",
  "noisy",
  "spreadsheets",
  "and",
  "guesswork.",
];

const FAQS = [
  {
    q: "Which bank statement formats can I upload?",
    a: "Money Matrix parses PDF, CSV, XLSX, and XLS statements, including password protected Indian bank PDFs.",
  },
  {
    q: "How does duplicate detection work on repeated imports?",
    a: "Each row is fingerprinted by your user ID, transaction date, exact amount, and normalized description so overlapping statement exports are skipped automatically.",
  },
  {
    q: "Can I fix categories after importing a statement?",
    a: "Yes. You can adjust categories and income or expense types in the upload preview table, or edit any saved transaction later from the ledger.",
  },
  {
    q: "Are monthly budgets tied to real transactions?",
    a: "Yes. Category budgets are stored in your account and measured directly against expenses recorded in the active month.",
  },
  {
    q: "What happens to my uploaded statement files?",
    a: "Temporary files are parsed on the server to extract transactions and removed automatically once parsing finishes.",
  },
  {
    q: "Can I export my records to CSV?",
    a: "Yes. Download monthly, yearly, category summary, or custom date range CSV reports anytime.",
  },
];

function RevealBlock({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      className={`lp-reveal${visible ? " is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

export default function LandingPage({ onGetStarted }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [legalDoc, setLegalDoc] = useState(null);
  const [previewTab, setPreviewTab] = useState("overview");
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 80, gy: 15, hover: false });
  const [scrollState, setScrollState] = useState({ progress: 0, scrolled: false });

  const [revealedCount, setRevealedCount] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? TAGLINE_WORDS.length
      : 0
  );
  const rootRef = useRef(null);
  const taglineRef = useRef(null);

  // Throttled 60fps scroll driver updating CSS variables directly on .lp-root
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let rafId = null;
    const updateScroll = () => {
      rafId = null;
      const y =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, y / docHeight));

      if (rootRef.current) {
        rootRef.current.style.setProperty("--scroll-y", `${y}px`);
        rootRef.current.style.setProperty("--scroll-p", progress.toFixed(4));
      }

      setScrollState((prev) => {
        const nextScrolled = y > 24;
        if (
          Math.abs(prev.progress - progress) < 0.002 &&
          prev.scrolled === nextScrolled
        ) {
          return prev;
        }
        return { progress, scrolled: nextScrolled };
      });
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.body.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.body.removeEventListener("scroll", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Word-by-word tagline reveal (B11)
  useEffect(() => {
    const el = taglineRef.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    let timer = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          let count = 0;
          timer = setInterval(() => {
            count += 1;
            setRevealedCount(count);
            if (count >= TAGLINE_WORDS.length) {
              clearInterval(timer);
            }
          }, 85);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (timer) clearInterval(timer);
    };
  }, []);

  const handleCardPointerMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 12; // -6deg to +6deg
    const rx = (0.5 - py) * 10; // -5deg to +5deg
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      hover: true,
    });
  };

  const resetCardTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 80, gy: 15, hover: false });
  };

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={rootRef} className="lp-root">
      <div
        className="lp-scroll-progress"
        style={{ transform: `scaleX(${scrollState.progress})` }}
        aria-hidden="true"
      />

      <a href="#main-content" className="lp-skip-link">
        Skip to content
      </a>

      {/* Floating Pill Navbar */}
      <div className="lp-nav-wrap">
        <nav
          className={`lp-nav${scrollState.scrolled ? " lp-nav--scrolled" : ""}`}
          aria-label="Primary navigation"
        >
          <div className="lp-nav-logo">
            <div className="lp-nav-logo-icon">
              <BrandMark size={17} />
            </div>
            <span className="lp-nav-logo-text">Money Matrix</span>
          </div>

          <div className="lp-nav-links">
            <button type="button" className="lp-nav-link" onClick={() => scrollTo("lp-features")}>
              Features
            </button>
            <button type="button" className="lp-nav-link" onClick={() => scrollTo("lp-how")}>
              How it works
            </button>
            <button type="button" className="lp-nav-link" onClick={() => scrollTo("lp-faq")}>
              FAQ
            </button>
          </div>

          <div className="lp-nav-actions">
            <button type="button" className="lp-btn-ghost" onClick={onGetStarted}>
              Sign in
            </button>
            <button type="button" className="lp-btn-primary" onClick={onGetStarted}>
              Create free account
            </button>
          </div>

          <button
            type="button"
            className="lp-mobile-toggle"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </nav>
      </div>

      {/* Full-height Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="lp-mobile-panel" role="dialog" aria-label="Mobile navigation">
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="lp-nav-logo-text">Money Matrix</span>
              <button
                type="button"
                className="lp-mobile-toggle"
                style={{ display: "inline-flex" }}
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>
            <div className="lp-mobile-links">
              {[
                { label: "Features", id: "lp-features" },
                { label: "How it works", id: "lp-how" },
                { label: "FAQ", id: "lp-faq" },
              ].map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className="lp-mobile-link"
                  style={{ animationDelay: `${idx * 60}ms` }}
                  onClick={() => scrollTo(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="lp-cta-primary"
            style={{ width: "100%", justifyContent: "center" }}
            onClick={onGetStarted}
          >
            Create free account →
          </button>
        </div>
      )}

      <main id="main-content">
        {/* Hero */}
        <section className="lp-hero">
          <div className="lp-container">
            <div className="lp-hero-inner">
              <div className="lp-hero-copy">
                <h1 className="lp-hero-headline">
                  Track every rupee.
                  <br />
                  Import statements.
                  <br />
                  Know your savings.
                </h1>
                <p className="lp-hero-sub">
                  Upload bank statements in seconds to categorize real spending, manage monthly budgets, and inspect cashflow trends in one private workspace.
                </p>
                <button type="button" className="lp-cta-primary" onClick={onGetStarted}>
                  Create free account →
                </button>
                <div className="lp-proof-line">
                  <span style={{ color: "#6ee7b7", display: "flex" }}>
                    <CheckIcon size={15} />
                  </span>
                  <span>Supports PDF, CSV, and XLSX bank statements with duplicate protection</span>
                </div>
              </div>

              {/* Interactive 3D Workspace Preview Card */}
              <div className="lp-3d-stage">
                <div
                  className="lp-preview-card"
                  aria-label="Interactive 3D workspace preview"
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={resetCardTilt}
                  style={{
                    transform: tilt.hover
                      ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.015)`
                      : `rotateX(${(scrollState.progress * 10 - 2).toFixed(2)}deg) rotateY(${(-4 + scrollState.progress * 8).toFixed(2)}deg)`,
                  }}
                >
                  <div
                    className="lp-3d-glare"
                    style={{
                      opacity: tilt.hover ? 1 : 0.45,
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(200, 162, 184, 0.22) 0%, transparent 55%)`,
                    }}
                  />

                  <div className="lp-preview-head lp-3d-layer-mid">
                    <div className="lp-preview-tabs" role="tablist" aria-label="Preview mode">
                      {[
                        { id: "overview", label: "Overview" },
                        { id: "statement", label: "Statement" },
                        { id: "budgets", label: "Budgets" },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          role="tab"
                          aria-selected={previewTab === t.id}
                          className={`lp-preview-tab${previewTab === t.id ? " active" : ""}`}
                          onClick={() => setPreviewTab(t.id)}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                    <span style={{ fontSize: 12, color: "#c8a2b8" }}>Interactive 3D</span>
                  </div>

                  {previewTab === "overview" && (
                    <>
                      <div className="lp-preview-grid lp-3d-layer-high">
                        <div className="lp-mini-box">
                          <div className="lp-mini-label">Total Balance</div>
                          <div className="lp-mini-val">₹1,42,860.45</div>
                        </div>
                        <div className="lp-mini-box">
                          <div className="lp-mini-label">Monthly Savings</div>
                          <div className="lp-mini-val" style={{ color: "#6ee7b7" }}>
                            ₹42,860.45
                          </div>
                        </div>
                      </div>

                      <div className="lp-preview-rows lp-3d-layer-mid">
                        {[
                          { name: "Swiggy", cat: "Food · UPI", amt: "-₹485.00", pos: false },
                          { name: "Acme Payroll", cat: "Income · Bank", amt: "+₹85,400.00", pos: true },
                          { name: "Uber India", cat: "Travel · Card", amt: "-₹340.00", pos: false },
                        ].map((r) => (
                          <div key={r.name} className="lp-preview-row">
                            <div>
                              <div style={{ fontWeight: 500 }}>{r.name}</div>
                              <div style={{ fontSize: 11, color: "#968d93" }}>{r.cat}</div>
                            </div>
                            <div
                              className="tabular"
                              style={{ fontWeight: 600, color: r.pos ? "#6ee7b7" : "#f28b82" }}
                            >
                              {r.amt}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {previewTab === "statement" && (
                    <div className="lp-preview-rows lp-3d-layer-high" style={{ borderTop: "none", paddingTop: 0 }}>
                      <div className="lp-mini-box" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>hdfc_june_statement.pdf</div>
                          <div style={{ fontSize: 11, color: "#968d93" }}>34 extracted · 2 duplicates skipped</div>
                        </div>
                        <span style={{ fontSize: 11, color: "#6ee7b7", fontWeight: 600 }}>Ready</span>
                      </div>
                      {[
                        { raw: "UPI/DR/ZOMATO MEDIA", cat: "Food", conf: "100%" },
                        { raw: "NEFT/CR/ACME PAYROLL", cat: "Income", conf: "100%" },
                        { raw: "CRED CREDIT CARD BILL", cat: "Finance", conf: "100%" },
                      ].map((row) => (
                        <div key={row.raw} className="lp-preview-row">
                          <div>
                            <div style={{ fontSize: 12, fontWeight: 500 }}>{row.raw}</div>
                            <div style={{ fontSize: 11, color: "#968d93" }}>Category: {row.cat}</div>
                          </div>
                          <span style={{ fontSize: 11, color: "#c8a2b8", fontWeight: 600 }}>{row.conf}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {previewTab === "budgets" && (
                    <div className="lp-preview-rows lp-3d-layer-high" style={{ borderTop: "none", paddingTop: 0 }}>
                      {[
                        { cat: "Food", spent: "₹12,400 / ₹15,000", pct: 82, color: "#c8a2b8" },
                        { cat: "Travel", spent: "₹4,200 / ₹6,000", pct: 70, color: "#6ee7b7" },
                        { cat: "Shopping", spent: "₹11,450 / ₹10,000", pct: 100, color: "#f28b82" },
                      ].map((b) => (
                        <div key={b.cat} className="lp-mini-box">
                          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                            <span style={{ fontWeight: 500 }}>{b.cat}</span>
                            <span className="tabular" style={{ color: "#968d93" }}>{b.spent}</span>
                          </div>
                          <div className="lp-mini-bar-track">
                            <div
                              className="lp-mini-bar-fill"
                              style={{ width: `${b.pct}%`, background: b.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Scroll-Driven Horizontal Feature Strip */}
        <div className="lp-scroll-track-wrap" aria-hidden="true">
          <div className="lp-scroll-track">
            {[
              "PDF Password Unlock",
              "Bank of Baroda & HDFC Parsing",
              "Duplicate Transaction Skipping",
              "Monthly Category Budgets",
              "CSV & XLSX Statement Import",
              "Custom Date Range Reports",
              "Merchant Normalization",
              "Private User Ledger",
            ].map((item) => (
              <span key={item} className="lp-track-chip">
                <span className="lp-track-dot" />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Benefits */}
        <section id="lp-features" className="lp-section">
          <div className="lp-container">
            <RevealBlock className="lp-section-head">
              <div className="lp-section-tag">Capabilities</div>
              <h2 className="lp-section-title">Everything needed to reconcile real accounts</h2>
              <p className="lp-section-sub">
                Built around real bank exports, editable categories, and transparent monthly limits.
              </p>
            </RevealBlock>

            <div className="lp-benefits-grid">
              {[
                {
                  Icon: StatementsIcon,
                  title: "Statement import",
                  desc: "Parse PDF, CSV, and XLSX exports, including password protected bank PDFs, with automatic duplicate skipping.",
                },
                {
                  Icon: InsightsIcon,
                  title: "Merchant detection",
                  desc: "Clean up noisy UPI and NEFT narrations into recognizable merchants and review uncertain entries before import.",
                },
                {
                  Icon: BudgetIcon,
                  title: "Monthly budgets",
                  desc: "Set category limits stored in your account and get early alerts when monthly spending approaches a cap.",
                },
                {
                  Icon: ReportsIcon,
                  title: "CSV exports",
                  desc: "Generate monthly, yearly, category summary, or custom date range CSV reports straight from your ledger.",
                },
              ].map((b, idx) => {
                const IconComp = b.Icon;
                return (
                  <RevealBlock key={b.title} delay={idx * 70}>
                    <article className="lp-benefit-card" style={{ height: "100%" }}>
                      <div className="lp-benefit-icon">
                        <IconComp size={18} />
                      </div>
                      <h3 className="lp-benefit-title">{b.title}</h3>
                      <p className="lp-benefit-desc">{b.desc}</p>
                    </article>
                  </RevealBlock>
                );
              })}
            </div>
          </div>
        </section>

        {/* Mandatory Tagline Reveal Section (B11) */}
        <section ref={taglineRef} className="lp-tagline-section" aria-label="Core promise">
          <div className="lp-container">
            <p className="lp-tagline-text">
              {TAGLINE_WORDS.map((word, idx) => (
                <span
                  key={idx}
                  className={`lp-reveal-word${idx < revealedCount ? " visible" : ""}`}
                >
                  {word}
                </span>
              ))}
            </p>
          </div>
        </section>

        {/* How It Works */}
        <section id="lp-how" className="lp-section">
          <div className="lp-container">
            <RevealBlock className="lp-section-head">
              <div className="lp-section-tag">Workflow</div>
              <h2 className="lp-section-title">Three steps from raw statement to clarity</h2>
            </RevealBlock>

            <div className="lp-steps-grid">
              {[
                {
                  num: "01",
                  title: "Create your private account",
                  desc: "Register with your email in seconds. Every transaction and budget stays scoped to your authenticated session.",
                },
                {
                  num: "02",
                  title: "Import statements or log entries",
                  desc: "Upload PDF, CSV, or XLSX bank statements, inspect extracted rows, adjust categories, and confirm import.",
                },
                {
                  num: "03",
                  title: "Track budgets and export reports",
                  desc: "Watch monthly category limits update automatically and export clean CSV reports whenever you need them.",
                },
              ].map((s, idx) => (
                <RevealBlock key={s.num} delay={idx * 80}>
                  <div className="lp-step-card" style={{ height: "100%" }}>
                    <div className="lp-step-num">{s.num}</div>
                    <h3 className="lp-benefit-title" style={{ marginBottom: 8 }}>
                      {s.title}
                    </h3>
                    <p className="lp-benefit-desc">{s.desc}</p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="lp-faq" className="lp-section">
          <div className="lp-container">
            <RevealBlock className="lp-section-head">
              <div className="lp-section-tag">Questions</div>
              <h2 className="lp-section-title">Frequently asked questions</h2>
            </RevealBlock>

            <RevealBlock>
              <div className="lp-faq-list">
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className="lp-faq-item">
                      <button
                        type="button"
                        className="lp-faq-btn"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <span style={{ color: "#c8a2b8" }}>{isOpen ? "−" : "+"}</span>
                      </button>
                      {isOpen && <div className="lp-faq-ans">{item.a}</div>}
                    </div>
                  );
                })}
              </div>
            </RevealBlock>
          </div>
        </section>

        {/* Final CTA */}
        <section className="lp-section">
          <div className="lp-container">
            <RevealBlock>
              <div className="lp-cta-box">
                <h2 className="lp-section-title" style={{ marginBottom: 4 }}>
                  Ready to organize your real transactions?
                </h2>
                <p className="lp-section-sub" style={{ maxWidth: 480 }}>
                  Create your free account and import your first bank statement in under a minute.
                </p>
                <button type="button" className="lp-cta-primary" onClick={onGetStarted}>
                  Create free account →
                </button>
              </div>
            </RevealBlock>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-inner">
            <span>© {new Date().getFullYear()} Money Matrix. All rights reserved.</span>
            <div className="lp-footer-legal">
              <button type="button" onClick={() => setLegalDoc("privacy")}>
                Privacy Policy
              </button>
              <button type="button" onClick={() => setLegalDoc("terms")}>
                Terms of Service
              </button>
            </div>
          </div>
        </div>
      </footer>

      {legalDoc && (
        <div className="mm-modal-overlay" onClick={() => setLegalDoc(null)}>
          <div className="mm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mm-modal-header">
              <h3>{legalDoc === "privacy" ? "Privacy Policy" : "Terms of Service"}</h3>
              <button type="button" onClick={() => setLegalDoc(null)}>✕</button>
            </div>
            <p style={{ color: "#968d93", fontSize: 13, lineHeight: 1.6 }}>
              {legalDoc === "privacy"
                ? "Money Matrix stores only your hashed credentials, transactions, budgets, and statement import history in your private database scope. Uploaded statement files are parsed temporarily and deleted after extraction."
                : "Money Matrix is a personal finance tracking and statement analysis tool. You are responsible for reviewing auto-categorized transactions and confirming figures before relying on exported reports."}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
