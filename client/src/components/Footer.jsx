import { BrandMark } from "./Icons";

function Footer() {
  return (
    <footer className="dashboard-footer">
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ color: "var(--mauve)", display: "flex" }}>
          <BrandMark size={16} />
        </span>
        <span style={{ color: "var(--ink)", fontWeight: 600 }}>Money Matrix</span>
        <span>· Private Personal Finance Ledger</span>
      </div>
      <div>© {new Date().getFullYear()} Money Matrix. All rights reserved.</div>
    </footer>
  );
}

export default Footer;
