import { useEffect, useRef } from "react";
import "./LandingPage.css";

/* ── Helper: scroll-reveal ──────────────────────────────────── */
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".lp-fade-up");
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("lp-visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

/* ── Helper: sticky nav ─────────────────────────────────────── */
function useStickyNav() {
  useEffect(() => {
    const nav = document.getElementById("lp-navbar");
    const onScroll = () => {
      if (!nav) return;
      if (window.scrollY > 20) nav.classList.add("lp-nav--scrolled");
      else nav.classList.remove("lp-nav--scrolled");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
}

export default function LandingPage({ onGetStarted }) {
  useScrollReveal();
  useStickyNav();

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="lp-root">
      {/* ── Ambient Background ───────────────────────────────── */}
      <div className="lp-bg" aria-hidden="true">
        <div className="lp-bg-blob-1" />
        <div className="lp-bg-blob-2" />
        <div className="lp-bg-blob-3" />
        <div className="lp-bg-grid" />
      </div>

      {/* ================================================================
          NAVBAR
      ================================================================ */}
      <nav className="lp-nav" id="lp-navbar" role="navigation" aria-label="Main navigation">
        <div className="lp-nav-inner">
          {/* Logo */}
          <div className="lp-nav-logo">
            <div className="lp-nav-logo-icon" aria-hidden="true">💎</div>
            <span className="lp-nav-logo-text">Money Matrix</span>
          </div>

          {/* Centre links */}
          <div className="lp-nav-links" role="menubar">
            <button className="lp-nav-link" role="menuitem" onClick={() => scrollTo("lp-features")}>Features</button>
            <button className="lp-nav-link" role="menuitem" onClick={() => scrollTo("lp-dashboard-preview")}>Analytics</button>
            <button className="lp-nav-link" role="menuitem" onClick={() => scrollTo("lp-how-it-works")}>Statements</button>
            <button className="lp-nav-link" role="menuitem" onClick={() => scrollTo("lp-cta")}>About</button>
          </div>

          {/* Actions */}
          <div className="lp-nav-actions">
            <button id="lp-nav-signin" className="lp-btn-ghost" onClick={onGetStarted}>Sign In</button>
            <button id="lp-nav-getstarted" className="lp-btn-primary" onClick={onGetStarted}>Get Started</button>
          </div>
        </div>
      </nav>

      {/* ================================================================
          HERO
      ================================================================ */}
      <section className="lp-hero" aria-labelledby="lp-hero-headline">
        <div className="lp-container">
          <div className="lp-hero-inner">
            {/* Left */}
            <div className="lp-hero-left">
              <div className="lp-hero-badge lp-fade-up">
                <span className="lp-hero-badge-dot" aria-hidden="true" />
                Intelligent Finance Platform
              </div>

              <h1 id="lp-hero-headline" className="lp-hero-headline lp-fade-up lp-fade-up-d1">
                Track Expenses.<br />
                Import Statements.<br />
                <span className="lp-hero-headline-accent">Grow Smarter.</span>
              </h1>

              <p className="lp-hero-sub lp-fade-up lp-fade-up-d2">
                Money Matrix helps you track expenses, import bank statements,
                manage budgets, and gain intelligent financial insights — all
                in one powerful dashboard.
              </p>

              <div className="lp-hero-ctas lp-fade-up lp-fade-up-d3">
                <button id="lp-hero-getstarted" className="lp-cta-primary" onClick={onGetStarted}>
                  Get Started Free
                  <span aria-hidden="true">→</span>
                </button>
                <button id="lp-hero-demo" className="lp-cta-secondary" onClick={() => scrollTo("lp-dashboard-preview")}>
                  <span className="lp-play-icon" aria-hidden="true">▶</span>
                  Watch Demo
                </button>
              </div>

              <div className="lp-hero-checklist lp-fade-up lp-fade-up-d4">
                {["Expense Tracking", "Statement Import", "Budget Management", "AI Insights"].map((item) => (
                  <div key={item} className="lp-check-item">
                    <div className="lp-check-icon" aria-hidden="true">✓</div>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — Floating Glass Cards */}
            <div className="lp-hero-right" aria-hidden="true">
              <div className="lp-hero-cards">

                {/* Card 1: Total Balance */}
                <div className="lp-float-card lp-float-card--main">
                  <div className="lp-fc-label">Total Balance</div>
                  <div className="lp-fc-value lp-fc-value--cyan">₹1,24,500</div>
                  <div className="lp-fc-trend lp-fc-trend--up">
                    <span>↑</span> +12.4% this month
                  </div>
                  <div className="lp-fc-bar-track">
                    <div className="lp-fc-bar-fill" style={{ width: "78%" }} />
                  </div>
                </div>

                {/* Card 2: Monthly Savings */}
                <div className="lp-float-card lp-float-card--savings">
                  <div className="lp-fc-label">Monthly Savings</div>
                  <div className="lp-fc-value lp-fc-value--purple">₹24,500</div>
                  <div className="lp-fc-trend lp-fc-trend--up">
                    <span>↑</span> Saved 18% more
                  </div>
                  <div className="lp-fc-bar-track">
                    <div className="lp-fc-bar-fill" style={{ width: "62%", background: "linear-gradient(90deg, #7C3AED, #a78bfa)" }} />
                  </div>
                </div>

                {/* Card 3: Food Spending */}
                <div className="lp-float-card lp-float-card--food">
                  <div className="lp-fc-label">Food Spending</div>
                  <div className="lp-fc-value lp-fc-value--orange">₹4,500</div>
                  <div className="lp-fc-trend lp-fc-trend--down">
                    <span>↓</span> 8% over budget
                  </div>
                </div>

                {/* Card 4: AI Insight */}
                <div className="lp-float-card lp-float-card--insight">
                  <div className="lp-fc-label">✨ AI Insight</div>
                  <div className="lp-fc-insight-text">
                    You saved 18% more this month compared to last month. Keep it up!
                  </div>
                  <div className="lp-fc-insight-badge">
                    🎯 Goal on track
                  </div>
                </div>

                {/* Card 5: Financial Health */}
                <div className="lp-float-card lp-float-card--health">
                  <div className="lp-fc-label">Financial Health</div>
                  <div className="lp-fc-health-ring">
                    <svg className="lp-fc-ring-svg" width="52" height="52" viewBox="0 0 52 52">
                      <defs>
                        <linearGradient id="healthGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#fbbf24" />
                          <stop offset="100%" stopColor="#f59e0b" />
                        </linearGradient>
                      </defs>
                      <circle className="lp-fc-ring-track" cx="26" cy="26" r="22" />
                      <circle className="lp-fc-ring-fill" cx="26" cy="26" r="22" />
                    </svg>
                    <div>
                      <div className="lp-fc-ring-num">92</div>
                      <div className="lp-fc-ring-score">/ 100 score</div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          TRUST BAR
      ================================================================ */}
      <div className="lp-trust">
        <div className="lp-container">
          <div className="lp-trust-inner">
            {[
              { number: "10,000+", label: "Transactions Processed" },
              { number: "₹50L+",   label: "Expenses Managed" },
              { number: "95%",     label: "Budget Accuracy" },
              { number: "99.9%",   label: "Platform Reliability" },
            ].map((item, i) => (
              <div key={i} className="lp-trust-divider">
                <div className="lp-trust-item lp-fade-up" style={{ transitionDelay: `${i * 0.1}s` }}>
                  <div className="lp-trust-number">{item.number}</div>
                  <div className="lp-trust-label">{item.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================================================================
          FEATURES BENTO GRID
      ================================================================ */}
      <section id="lp-features" className="lp-section" aria-labelledby="lp-features-title">
        <div className="lp-container">
          <div className="lp-section-head-center lp-fade-up">
            <div className="lp-section-tag">✦ Features</div>
            <h2 id="lp-features-title" className="lp-section-title">
              Everything you need to master your finances
            </h2>
            <p className="lp-section-sub">
              Powerful tools designed for individuals who want real control
              over their financial life.
            </p>
          </div>

          <div className="lp-bento">
            {/* Card 1 — Expense Tracking (wide) */}
            <div className="lp-bento-card lp-bento-card--wide lp-fade-up lp-fade-up-d1">
              <div className="lp-bento-icon lp-bento-icon--cyan">📊</div>
              <div className="lp-bento-title">Expense Tracking</div>
              <div className="lp-bento-desc">
                Log and categorize every transaction automatically. See where your money
                goes with real-time spending breakdowns, category budgets, and
                merchant-level insights.
              </div>
              <div className="lp-bento-pill lp-bento-pill--cyan">Real-time</div>
            </div>

            {/* Card 2 — Statement Import (medium) */}
            <div className="lp-bento-card lp-bento-card--medium lp-fade-up lp-fade-up-d2">
              <div className="lp-bento-icon lp-bento-icon--purple">📂</div>
              <div className="lp-bento-title">Statement Import</div>
              <div className="lp-bento-desc">
                Upload PDF or CSV bank statements. Our parser extracts and
                categorizes every transaction instantly — no manual entry needed.
              </div>
              <div className="lp-bento-pill lp-bento-pill--purple">PDF & CSV</div>
            </div>

            {/* Card 3 — AI Insights (narrow) */}
            <div className="lp-bento-card lp-bento-card--narrow lp-fade-up lp-fade-up-d3">
              <div className="lp-bento-icon lp-bento-icon--green">✨</div>
              <div className="lp-bento-title">AI Insights</div>
              <div className="lp-bento-desc">
                Get smart recommendations and spending pattern analysis powered
                by AI to help you make better decisions.
              </div>
              <div className="lp-bento-pill lp-bento-pill--green">AI Powered</div>
            </div>

            {/* Card 4 — Budget Management (half) */}
            <div className="lp-bento-card lp-bento-card--half lp-fade-up lp-fade-up-d1">
              <div className="lp-bento-icon lp-bento-icon--orange">🎯</div>
              <div className="lp-bento-title">Budget Management</div>
              <div className="lp-bento-desc">
                Set monthly budgets per category and track your progress with
                visual progress bars. Get alerts when you're approaching your limit.
              </div>
            </div>

            {/* Card 5 — Analytics Dashboard (third) */}
            <div className="lp-bento-card lp-bento-card--third lp-fade-up lp-fade-up-d2">
              <div className="lp-bento-icon lp-bento-icon--blue">📈</div>
              <div className="lp-bento-title">Analytics Dashboard</div>
              <div className="lp-bento-desc">
                Monthly trends, category breakdowns, and spending comparisons
                visualized in beautiful interactive charts.
              </div>
            </div>

            {/* Card 6 — Financial Health (third) */}
            <div className="lp-bento-card lp-bento-card--third lp-fade-up lp-fade-up-d3">
              <div className="lp-bento-icon lp-bento-icon--yellow">🏆</div>
              <div className="lp-bento-title">Financial Health Score</div>
              <div className="lp-bento-desc">
                Your personal finance score updated monthly based on spending
                habits, savings rate, and budget adherence.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          DASHBOARD PREVIEW
      ================================================================ */}
      <section id="lp-dashboard-preview" className="lp-section" aria-labelledby="lp-preview-title">
        <div className="lp-container">
          <div className="lp-section-head-center lp-fade-up">
            <div className="lp-section-tag">👁 Preview</div>
            <h2 id="lp-preview-title" className="lp-section-title">
              Your dashboard, beautifully organized
            </h2>
            <p className="lp-section-sub">
              A clean, powerful interface that gives you a complete picture
              of your financial health at a glance.
            </p>
          </div>

          <div className="lp-preview-wrapper lp-fade-up lp-fade-up-d1" aria-label="Dashboard preview screenshot">
            {/* Browser chrome */}
            <div className="lp-preview-bar">
              <div className="lp-preview-dot lp-preview-dot--red" />
              <div className="lp-preview-dot lp-preview-dot--yellow" />
              <div className="lp-preview-dot lp-preview-dot--green" />
              <div className="lp-preview-url">app.moneymatrix.in — Dashboard</div>
            </div>

            {/* Mock dashboard body */}
            <div className="lp-preview-body">
              {/* Sidebar */}
              <div className="lp-preview-sidebar">
                <div className="lp-preview-sidebar-item lp-preview-sidebar-item--active">
                  <div className="lp-preview-sidebar-dot" />Dashboard
                </div>
                {["Transactions", "Analytics", "Budgets", "Statements", "Reports"].map(label => (
                  <div key={label} className="lp-preview-sidebar-item">
                    <div className="lp-preview-sidebar-dot" />{label}
                  </div>
                ))}
              </div>

              {/* Main content */}
              <div className="lp-preview-main">
                {/* Stat cards */}
                <div className="lp-preview-stats">
                  {[
                    { label: "Total Balance", value: "₹1,24,500", cls: "lp-preview-stat-value--cyan" },
                    { label: "Monthly Spend", value: "₹38,200",  cls: "lp-preview-stat-value--purple" },
                    { label: "Savings",       value: "₹24,500",  cls: "lp-preview-stat-value--green" },
                  ].map((s) => (
                    <div key={s.label} className="lp-preview-stat">
                      <div className="lp-preview-stat-label">{s.label}</div>
                      <div className={`lp-preview-stat-value ${s.cls}`}>{s.value}</div>
                    </div>
                  ))}
                </div>

                {/* Chart */}
                <div className="lp-preview-chart">
                  <div className="lp-preview-chart-title">Monthly Spending Overview</div>
                  <div className="lp-preview-chart-bars">
                    {[55, 70, 45, 88, 60, 75, 50, 92, 65, 80, 58, 100].map((h, i) => (
                      <div key={i} className="lp-preview-bar-wrap">
                        <div
                          className="lp-preview-bar-fill"
                          style={{ height: `${h}%`, opacity: i === 11 ? 1 : 0.5 + h / 200 }}
                        />
                        <div className="lp-preview-bar-label">
                          {["J","F","M","A","M","J","J","A","S","O","N","D"][i]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          HOW IT WORKS
      ================================================================ */}
      <section id="lp-how-it-works" className="lp-section" aria-labelledby="lp-hiw-title">
        <div className="lp-container">
          <div className="lp-section-head-center lp-fade-up">
            <div className="lp-section-tag">⚡ Process</div>
            <h2 id="lp-hiw-title" className="lp-section-title">
              Up and running in minutes
            </h2>
            <p className="lp-section-sub">
              Four simple steps to transform how you manage money.
            </p>
          </div>

          <div className="lp-steps">
            {[
              {
                num: "1",
                title: "Create Your Account",
                desc: "Sign up with your email in under 30 seconds. No credit card required. Your data is always private and encrypted.",
              },
              {
                num: "2",
                title: "Add Transactions or Upload Statement",
                desc: "Manually log transactions or upload a PDF/CSV bank statement. Money Matrix parses and categorizes everything automatically.",
              },
              {
                num: "3",
                title: "Analyze Your Spending",
                desc: "Explore your spending patterns through charts, category breakdowns, budget trackers, and your personalized financial health score.",
              },
              {
                num: "4",
                title: "Improve Financial Decisions",
                desc: "Use AI-powered insights and monthly reports to make smarter choices — spend less, save more, grow faster.",
              },
            ].map((step, i) => (
              <div key={i} className="lp-step lp-fade-up" style={{ transitionDelay: `${i * 0.15}s` }}>
                <div className="lp-step-left">
                  <div className="lp-step-num" aria-label={`Step ${step.num}`}>{step.num}</div>
                  <div className="lp-step-line" aria-hidden="true" />
                </div>
                <div className="lp-step-content">
                  <div className="lp-step-title">{step.title}</div>
                  <div className="lp-step-desc">{step.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          AI INSIGHTS SHOWCASE
      ================================================================ */}
      <section className="lp-section" aria-labelledby="lp-insights-title">
        <div className="lp-container">
          <div className="lp-section-head-center lp-fade-up">
            <div className="lp-section-tag">✨ Intelligence</div>
            <h2 id="lp-insights-title" className="lp-section-title">
              AI that actually understands your money
            </h2>
            <p className="lp-section-sub">
              Real-time intelligent insights that help you course-correct before
              it's too late.
            </p>
          </div>

          <div className="lp-insights-grid">
            {[
              {
                icon: "🍔",
                iconCls: "lp-insight-icon--red",
                title: "Food spending increased 18%",
                desc: "Your food & dining expenses have risen ₹810 compared to last month. Swiggy and Zomato account for 64% of this.",
                tag: "⚠ Warning",
                tagCls: "lp-insight-tag--warning",
              },
              {
                icon: "🛍",
                iconCls: "lp-insight-icon--orange",
                title: "Amazon purchases exceeded budget",
                desc: "You've spent ₹6,200 on Amazon this month, which is ₹1,200 over your ₹5,000 shopping budget.",
                tag: "🔔 Alert",
                tagCls: "lp-insight-tag--alert",
              },
              {
                icon: "💰",
                iconCls: "lp-insight-icon--green",
                title: "You saved ₹4,500 this month",
                desc: "Great discipline! Your savings rate is 18% — the highest it's been in 4 months. You're on track for your goal.",
                tag: "✅ Achievement",
                tagCls: "lp-insight-tag--success",
              },
              {
                icon: "🛵",
                iconCls: "lp-insight-icon--blue",
                title: "Most used merchant: Swiggy",
                desc: "You placed 14 orders from Swiggy this month totalling ₹3,200. Consider cooking at home 3x per week to save ₹1,000.",
                tag: "📊 Insight",
                tagCls: "lp-insight-tag--info",
              },
            ].map((ins, i) => (
              <div key={i} className="lp-insight-card lp-fade-up" style={{ transitionDelay: `${i * 0.12}s` }}>
                <div className={`lp-insight-icon ${ins.iconCls}`} aria-hidden="true">{ins.icon}</div>
                <div className="lp-insight-content">
                  <div className="lp-insight-title">{ins.title}</div>
                  <div className="lp-insight-desc">{ins.desc}</div>
                  <div className={`lp-insight-tag ${ins.tagCls}`}>{ins.tag}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          FINAL CTA
      ================================================================ */}
      <section id="lp-cta" className="lp-cta-section" aria-labelledby="lp-cta-title">
        <div className="lp-container">
          <div className="lp-cta-box lp-fade-up">
            <div className="lp-section-tag" style={{ margin: "0 auto 20px" }}>🚀 Get Started</div>
            <h2 id="lp-cta-title" className="lp-cta-title">
              Ready to take control<br />of your finances?
            </h2>
            <p className="lp-cta-sub">
              Join thousands of users who track smarter, save more, and
              build lasting financial habits with Money Matrix.
            </p>
            <div className="lp-cta-btns">
              <button id="lp-cta-getstarted" className="lp-cta-primary" onClick={onGetStarted}>
                Get Started Free
                <span aria-hidden="true">→</span>
              </button>
              <button id="lp-cta-signin" className="lp-cta-secondary" onClick={onGetStarted}>
                Sign In
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          FOOTER
      ================================================================ */}
      <footer className="lp-footer" role="contentinfo">
        <div className="lp-container">
          <div className="lp-footer-inner">
            <div className="lp-footer-top">
              <div className="lp-footer-brand">
                <div className="lp-footer-brand-name">
                  <div className="lp-footer-logo-icon" aria-hidden="true">💎</div>
                  <span className="lp-footer-logo-text">Money Matrix</span>
                </div>
                <p className="lp-footer-tagline">
                  Track expenses, import statements, and grow smarter with
                  AI-powered financial insights.
                </p>
              </div>

              <div className="lp-footer-cols">
                <div>
                  <div className="lp-footer-col-title">Product</div>
                  <div className="lp-footer-col-links">
                    {["Features", "Analytics", "Reports", "Statements"].map((l) => (
                      <button key={l} className="lp-footer-col-link" onClick={onGetStarted}>{l}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="lp-footer-col-title">Connect</div>
                  <div className="lp-footer-col-links">
                    <a
                      href="https://github.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lp-footer-col-link"
                    >GitHub</a>
                    <a
                      href="https://linkedin.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="lp-footer-col-link"
                    >LinkedIn</a>
                  </div>
                </div>
              </div>
            </div>

            <div className="lp-footer-bottom">
              <span className="lp-footer-copy">© 2025 Money Matrix. All rights reserved.</span>
              <div className="lp-footer-legal">
                <button className="lp-footer-legal-link">Privacy Policy</button>
                <button className="lp-footer-legal-link">Terms of Service</button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
