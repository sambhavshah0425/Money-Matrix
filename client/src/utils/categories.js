export const TRANSACTION_CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Utilities",
  "Entertainment",
  "Health",
  "Finance",
  "Investment",
  "Income",
  "Other",
  "Review Needed",
];

export const EXPENSE_CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Utilities",
  "Entertainment",
  "Health",
  "Finance",
  "Investment",
  "Other",
];

export const CATEGORY_META = {
  Food: { kind: "food", color: "#C8A2B8", bg: "rgba(200, 162, 184, 0.14)" },
  Travel: { kind: "travel", color: "#E5C07B", bg: "rgba(229, 192, 123, 0.14)" },
  Transport: { kind: "travel", color: "#E5C07B", bg: "rgba(229, 192, 123, 0.14)" },
  Shopping: { kind: "shopping", color: "#F28B82", bg: "rgba(242, 139, 130, 0.14)" },
  Utilities: { kind: "utilities", color: "#9EC5AB", bg: "rgba(158, 197, 171, 0.14)" },
  Entertainment: { kind: "entertainment", color: "#D4A3B8", bg: "rgba(212, 163, 184, 0.14)" },
  Health: { kind: "health", color: "#6EE7B7", bg: "rgba(110, 231, 183, 0.14)" },
  Finance: { kind: "finance", color: "#B8A9C9", bg: "rgba(184, 169, 201, 0.14)" },
  Investment: { kind: "investment", color: "#86EFAC", bg: "rgba(134, 239, 172, 0.14)" },
  Income: { kind: "income", color: "#6EE7B7", bg: "rgba(110, 231, 183, 0.14)" },
  Other: { kind: "other", color: "#968D93", bg: "rgba(150, 141, 147, 0.14)" },
  "Review Needed": { kind: "review", color: "#E5C07B", bg: "rgba(229, 192, 123, 0.16)" },
};

export function normalizeCategory(cat) {
  if (!cat) return "Other";
  const lower = String(cat).trim().toLowerCase();
  if (lower === "others" || lower === "other") return "Other";
  if (lower === "transport") return "Travel";
  const exact = TRANSACTION_CATEGORIES.find((c) => c.toLowerCase() === lower);
  return exact || String(cat).trim();
}

export function getCategoryMeta(cat) {
  const norm = normalizeCategory(cat);
  return (
    CATEGORY_META[norm] ||
    CATEGORY_META[cat] || {
      kind: "other",
      color: "#C8A2B8",
      bg: "rgba(200, 162, 184, 0.14)",
    }
  );
}

export function formatINR(amount, withDecimals = false) {
  const n = Number(amount || 0);
  return n.toLocaleString("en-IN", {
    minimumFractionDigits: withDecimals ? 2 : 0,
    maximumFractionDigits: withDecimals ? 2 : 0,
  });
}
