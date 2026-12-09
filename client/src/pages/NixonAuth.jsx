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
  const [mode, setMode] = useState("login"); // "login" | "signup" | "forgot"
  const [forgotStep, setForgotStep] = useState(1); // 1 = request code, 2 = enter code + new password
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    resetCode: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [devPreviewCode, setDevPreviewCode] = useState("");

  const setField = (key) => (e) => {
    setError("");
    setForm({ ...form, [key]: e.target.value });
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setForgotStep(1);
    setError("");
    setStatusMsg("");
    setDevPreviewCode("");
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
          switchMode("login");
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

  const handleRequestResetCode = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    setDevPreviewCode("");

    const email = form.email.trim();
    if (!email) {
      setError("Enter your registered email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      if (res.data?.previewCode) {
        setDevPreviewCode(res.data.previewCode);
      }
      setStatusMsg(res.data?.message || "Reset code generated.");
      setForgotStep(2);
    } catch (err) {
      setError(err.response?.data?.message || "Could not send reset code.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");

    const email = form.email.trim();
    const code = form.resetCode.trim();
    const newPassword = form.newPassword.trim();

    if (!code || code.length !== 6) {
      setError("Enter the 6-digit reset code.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== form.confirmPassword.trim()) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/reset-password", {
        email,
        code,
        newPassword,
      });

      setStatusMsg("Password updated. Signing you in...");
      if (res.data?.token) {
        setTimeout(() => {
          onAuthSuccess?.(res.data.token, res.data.user);
        }, 450);
      } else {
        setTimeout(() => switchMode("login"), 900);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password.");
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
          {mode !== "forgot" && (
            <div className="ma-mode-tabs">
              <button
                type="button"
                className={`ma-mode-tab${mode === "login" ? " active" : ""}`}
                onClick={() => switchMode("login")}
              >
                Sign in
              </button>
              <button
                type="button"
                className={`ma-mode-tab${mode === "signup" ? " active" : ""}`}
                onClick={() => switchMode("signup")}
              >
                Create account
              </button>
            </div>
          )}

          {mode === "forgot" ? (
            <>
              <h2 className="ma-form-title">Reset your password</h2>
              <p className="ma-form-sub">
                {forgotStep === 1
                  ? "Enter your account email to receive a 6-digit verification code."
                  : `Enter the 6-digit code for ${form.email} and choose a new password.`}
              </p>

              {error && (
                <div className="ma-error" role="alert">
                  {error}
                </div>
              )}
              {statusMsg && <div className="ma-success">{statusMsg}</div>}
              {devPreviewCode && (
                <div className="ma-dev-code">
                  Local dev verification code:{" "}
                  <strong style={{ fontFamily: "Geist Mono, monospace", letterSpacing: 2 }}>
                    {devPreviewCode}
                  </strong>
                </div>
              )}

              {forgotStep === 1 ? (
                <form onSubmit={handleRequestResetCode}>
                  <div className="ma-field">
                    <label htmlFor="reset-email">Email address</label>
                    <div className="ma-input-wrap">
                      <input
                        id="reset-email"
                        type="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={setField("email")}
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>
                  <button type="submit" className="ma-submit-btn" disabled={loading}>
                    {loading ? "Sending code..." : "Send reset code"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset}>
                  <div className="ma-field">
                    <label htmlFor="reset-code">6-digit reset code</label>
                    <div className="ma-input-wrap">
                      <input
                        id="reset-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="123456"
                        value={form.resetCode}
                        onChange={setField("resetCode")}
                        required
                      />
                    </div>
                  </div>

                  <div className="ma-field">
                    <label htmlFor="reset-new-pass">New password (minimum 6 characters)</label>
                    <div className="ma-input-wrap">
                      <input
                        id="reset-new-pass"
                        type={showPass ? "text" : "password"}
                        placeholder="••••••••"
                        value={form.newPassword}
                        onChange={setField("newPassword")}
                        autoComplete="new-password"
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

                  <div className="ma-field">
                    <label htmlFor="reset-confirm-pass">Confirm new password</label>
                    <div className="ma-input-wrap">
                      <input
                        id="reset-confirm-pass"
                        type={showPass ? "text" : "password"}
                        placeholder="••••••••"
                        value={form.confirmPassword}
                        onChange={setField("confirmPassword")}
                        autoComplete="new-password"
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" className="ma-submit-btn" disabled={loading}>
                    {loading ? "Updating password..." : "Reset password & Sign in"}
                  </button>
                </form>
              )}

              <div style={{ marginTop: 16, display: "flex", justifyContent: "space-between" }}>
                <button
                  type="button"
                  className="ma-link-btn"
                  onClick={() => switchMode("login")}
                >
                  ← Back to sign in
                </button>
                {forgotStep === 2 && (
                  <button
                    type="button"
                    className="ma-link-btn"
                    onClick={handleRequestResetCode}
                    disabled={loading}
                  >
                    Resend code
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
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

                {mode === "login" && (
                  <div className="ma-forgot-row">
                    <button
                      type="button"
                      className="ma-link-btn"
                      onClick={() => switchMode("forgot")}
                    >
                      Forgot password?
                    </button>
                  </div>
                )}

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
            </>
          )}
        </div>
      </div>
    </div>
  );
}
