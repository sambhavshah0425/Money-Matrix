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

export default function LandingPage({ onGetStarted }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [legalDoc, setLegalDoc] = useState(null);
  const [revealedCount, setRevealedCount] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? TAGLINE_WORDS.length
      : 0
  );
  const taglineRef = useRef(null);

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

  const scrollTo = (id) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="lp-root">
      <a href="#main-content" className="lp-skip-link">
        Skip to content
      </a>

      {/* Floating Pill Navbar */}
      <div className="lp-nav-wrap">
        <nav className="lp-nav" aria-label="Primary navigation">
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

              {/* Workspace Preview Card */}
              <div className="lp-preview-card" aria-label="Sample workspace layout preview">
                <div className="lp-preview-head">
                  <span>Workspace overview</span>
                  <span style={{ color: "#c8a2b8" }}>INR Ledger</span>
                </div>

                <div className="lp-preview-grid">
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

                <div className="lp-preview-rows">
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
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section id="lp-features" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head">
              <div className="lp-section-tag">Capabilities</div>
              <h2 className="lp-section-title">Everything needed to reconcile real accounts</h2>
              <p className="lp-section-sub">
                Built around real bank exports, editable categories, and transparent monthly limits.
              </p>
            </div>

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
              ].map((b) => {
                const IconComp = b.Icon;
                return (
                  <article key={b.title} className="lp-benefit-card">
                    <div className="lp-benefit-icon">
                      <IconComp size={18} />
                    </div>
                    <h3 className="lp-benefit-title">{b.title}</h3>
                    <p className="lp-benefit-desc">{b.desc}</p>
                  </article>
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
            <div className="lp-section-head">
              <div className="lp-section-tag">Workflow</div>
              <h2 className="lp-section-title">Three steps from raw statement to clarity</h2>
            </div>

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
              ].map((s) => (
                <div key={s.num} className="lp-step-card">
                  <div className="lp-step-num">{s.num}</div>
                  <h3 className="lp-benefit-title" style={{ marginBottom: 8 }}>
                    {s.title}
                  </h3>
                  <p className="lp-benefit-desc">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="lp-faq" className="lp-section">
          <div className="lp-container">
            <div className="lp-section-head">
              <div className="lp-section-tag">Questions</div>
              <h2 className="lp-section-title">Frequently asked questions</h2>
            </div>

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
          </div>
        </section>

        {/* Final CTA */}
        <section className="lp-section">
          <div className="lp-container">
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
