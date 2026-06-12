import api from "../api/axios";
import { useState } from "react";
import "./NixonAuth.css";

const API = import.meta.env.VITE_API_URL;

function FieldIcon({ children }) {
  return <span className="ma-field-icon" aria-hidden="true">{children}</span>;
}

function AuthField({
  label,
  type = "text",
  value,
  onChange,
  required = true,
  icon,
  rightElement,
}) {
  return (
    <div className={`ma-field-wrapper slide-element${value ? " field-filled" : ""}`}>
      <input
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={type === "password" ? "current-password" : type === "email" ? "email" : "off"}
      />
      <label>{label}</label>
      {rightElement ?? (icon ? <FieldIcon>{icon}</FieldIcon> : null)}
    </div>
  );
}

const UserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const EyeIcon = ({ open }) =>
  open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  );

export default function NixonAuth() {
  const [mode, setMode] = useState("signup");

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    country: "India",
  });

  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const url =
        mode === "signup"
          ? `${API}/auth/register`
          : `${API}/auth/login`;

      const payload =
        mode === "signup"
          ? {
              name: (form.firstName + " " + form.lastName).trim(),
              email: form.email.trim(),
              password: form.password.trim(),
            }
          : {
              email: form.email.trim(),
              password: form.password.trim(),
            };

      console.log("SENDING:", payload);

      const res = await api.post(url, payload);

      if (mode === "login") {
        sessionStorage.setItem("token", res.data.token);
        console.log("TOKEN SAVED:", res.data.token);

        setSubmitted(true);

        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }

      if (mode === "signup") {
        setSubmitted(true);

        setTimeout(() => {
          setMode("login");
          setSubmitted(false);
        }, 1200);
      }
    } catch (err) {
      console.log("ERROR FULL:", err);
      console.log("ERROR DATA:", err.response?.data);

      alert(err.response?.data?.message || "Something went wrong");
    }
  };

  const switchToSignup = (e) => {
    e.preventDefault();
    setMode("signup");
    setSubmitted(false);
  };

  const switchToLogin = (e) => {
    e.preventDefault();
    setMode("login");
    setSubmitted(false);
  };

  const passwordToggle = (
    <button
      type="button"
      className="ma-toggle-pass"
      onClick={() => setShowPass(!showPass)}
      aria-label={showPass ? "Hide password" : "Show password"}
    >
      <EyeIcon open={showPass} />
    </button>
  );

  return (
    <div className="ma-page">
      <div className="ma-brand">
        <div className="ma-brand-icon" aria-hidden="true">💎</div>
        <span className="ma-brand-text">Money Matrix</span>
      </div>

      <div className={`ma-auth-wrapper${mode === "signup" ? " toggled" : ""}`}>
        <div className="ma-background-shape" aria-hidden="true" />
        <div className="ma-secondary-shape" aria-hidden="true" />

        {/* ── Login panel ─────────────────────────────────────── */}
        <div className="ma-credentials-panel signin">
          <h2 className="slide-element">Login</h2>

          {submitted && mode === "login" && (
            <p className="ma-success-banner">Login successful!</p>
          )}

          <form onSubmit={handleSubmit}>
            <AuthField
              label="Email"
              type="email"
              value={form.email}
              onChange={set("email")}
              icon={<MailIcon />}
            />

            <AuthField
              label="Password"
              type={showPass ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              rightElement={passwordToggle}
            />

            <div className="ma-field-wrapper slide-element">
              <button className="ma-submit-button" type="submit">
                Login
              </button>
            </div>

            <div className="ma-switch-link slide-element">
              <p>
                Don&apos;t have an account?
                <br />
                <a href="#" className="register-trigger" onClick={switchToSignup}>
                  Sign Up
                </a>
              </p>
            </div>
          </form>
        </div>

        <div className="ma-welcome-section signin">
          <h2 className="slide-element">Welcome Back</h2>
          <p className="slide-element">
            Continue tracking your expenses and financial goals.
          </p>
        </div>

        {/* ── Register panel ──────────────────────────────────── */}
        <div className="ma-credentials-panel signup">
          <h2 className="slide-element">Register</h2>

          {submitted && mode === "signup" && (
            <p className="ma-success-banner">Account created!</p>
          )}

          <form onSubmit={handleSubmit}>
            <AuthField
              label="First Name"
              value={form.firstName}
              onChange={set("firstName")}
              icon={<UserIcon />}
            />

            <AuthField
              label="Last Name"
              value={form.lastName}
              onChange={set("lastName")}
              icon={<UserIcon />}
            />

            <AuthField
              label="Email"
              type="email"
              value={form.email}
              onChange={set("email")}
              icon={<MailIcon />}
            />

            <AuthField
              label="Password"
              type={showPass ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              rightElement={passwordToggle}
            />

            <div className="ma-field-wrapper slide-element">
              <button className="ma-submit-button" type="submit">
                Register
              </button>
            </div>

            <div className="ma-switch-link slide-element">
              <p>
                Already have an account?
                <br />
                <a href="#" className="login-trigger" onClick={switchToLogin}>
                  Sign In
                </a>
              </p>
            </div>
          </form>
        </div>

        <div className="ma-welcome-section signup">
          <h2 className="slide-element">Start Your Financial Journey</h2>
          <p className="slide-element">
            Track spending, import statements, and gain financial insights.
          </p>
        </div>
      </div>
    </div>
  );
}
