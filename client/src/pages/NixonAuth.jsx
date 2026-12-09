import { useState } from "react";
import api from "../api/axios";
import { BrandMark, CheckIcon } from "../components/Icons";
import "./NixonAuth.css";

const EyeIcon = ({ open }) =>
  open ? (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  );

export default function NixonAuth({ onAuthSuccess, onBack }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const setField = (key) => (e) => {
    setError("");
    setForm({ ...form, [key]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");

    const email = form.email.trim();
    const password = form.password.trim();

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    if (mode === "signup") {
      const fullName = `${form.firstName} ${form.lastName}`.trim();
      if (!fullName) {
        setError("Please enter your name.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/auth/register" : "/auth/login";
      const payload =
        mode === "signup"
          ? {
              name: `${form.firstName} ${form.lastName}`.trim(),
              email,
              password,
            }
          : { email, password };

      const res = await api.post(endpoint, payload);

      if (res.data?.token) {
        setStatusMsg(
          mode === "signup"
            ? "Account created. Opening your dashboard..."
            : "Signed in. Opening your dashboard..."
        );
        setTimeout(() => {
          onAuthSuccess?.(res.data.token, res.data.user);
        }, 350);
      } else if (mode === "signup") {
        setStatusMsg("Account created. Please sign in.");
        setTimeout(() => {
          setMode("login");
          setStatusMsg("");
        }, 800);
      }
    } catch (err) {
      const msg =
        err.code === "ECONNABORTED"
          ? "Server is waking up. Please try again in a few seconds."
          : err.response?.data?.message || "Authentication failed. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ma-page">
      <div className="ma-topbar">
        <div className="ma-brand">
          <div className="ma-brand-icon">
            <BrandMark size={18} />
          </div>
          <span className="ma-brand-text">Money Matrix</span>
        </div>
        {onBack && (
          <button type="button" className="ma-back-btn" onClick={onBack}>
            ← Back to home
          </button>
        )}
      </div>

      <div className="ma-shell">
        <div className="ma-editorial-pane">
          <div>
            <span className="ma-editorial-badge">Private Finance Workspace</span>
            <h1 className="ma-editorial-title">
              Every rupee accounted for in one calm ledger.
            </h1>
            <p className="ma-editorial-sub">
              Import bank statements, manage category limits, and review real cashflow trends with complete privacy.
            </p>
          </div>

          <div className="ma-trust-list">
            {[
              "Parse PDF, CSV, and XLSX statements including password protected PDFs",
              "Automatic duplicate detection and merchant categorization",
              "Real monthly category budgets and clean CSV report exports",
            ].map((point) => (
              <div key={point} className="ma-trust-item">
                <span className="ma-trust-check">
                  <CheckIcon size={13} />
                </span>
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="ma-form-pane">
          <div className="ma-mode-tabs">
            <button
              type="button"
              className={`ma-mode-tab${mode === "login" ? " active" : ""}`}
              onClick={() => {
                setMode("login");
                setError("");
                setStatusMsg("");
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className={`ma-mode-tab${mode === "signup" ? " active" : ""}`}
              onClick={() => {
                setMode("signup");
                setError("");
                setStatusMsg("");
              }}
            >
              Create account
            </button>
          </div>

          <h2 className="ma-form-title">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p className="ma-form-sub">
            {mode === "login"
              ? "Sign in with your email to access your transactions."
              : "Start tracking real expenses and bank statements in seconds."}
          </p>

          {error && (
            <div className="ma-error" role="alert">
              {error}
            </div>
          )}
          {statusMsg && <div className="ma-success">{statusMsg}</div>}

          <form onSubmit={handleSubmit}>
            {mode === "signup" && (
              <div className="ma-name-row">
                <div className="ma-field">
                  <label htmlFor="auth-first-name">First name</label>
                  <div className="ma-input-wrap">
                    <input
                      id="auth-first-name"
                      type="text"
                      placeholder="Sambhav"
                      value={form.firstName}
                      onChange={setField("firstName")}
                      required
                    />
                  </div>
                </div>
                <div className="ma-field">
                  <label htmlFor="auth-last-name">Last name</label>
                  <div className="ma-input-wrap">
                    <input
                      id="auth-last-name"
                      type="text"
                      placeholder="Shah"
                      value={form.lastName}
                      onChange={setField("lastName")}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="ma-field">
              <label htmlFor="auth-email">Email address</label>
              <div className="ma-input-wrap">
                <input
                  id="auth-email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={setField("email")}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="ma-field">
              <label htmlFor="auth-password">
                {mode === "signup" ? "Password (minimum 6 characters)" : "Password"}
              </label>
              <div className="ma-input-wrap">
                <input
                  id="auth-password"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={setField("password")}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                />
                <button
                  type="button"
                  className="ma-input-icon"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                >
                  <EyeIcon open={showPass} />
                </button>
              </div>
            </div>

            <button type="submit" className="ma-submit-btn" disabled={loading}>
              {loading
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                ? "Sign in"
                : "Create free account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
