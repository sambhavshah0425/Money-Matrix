/**
 * insightService.js
 *
 * Generates human-readable spending insight strings from a batch of
 * imported transactions. Returns 3–5 insights as an array of strings.
 */

/**
 * Format a number as Indian Rupee string.
 */
function fmt(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

/**
 * Generate insights from an array of imported transaction objects.
 * @param {Array} transactions  — saved Transaction documents (plain objects)
 * @returns {string[]}
 */
function generateInsights(transactions) {
  if (!transactions || transactions.length === 0) return [];

  const insights = [];

  // ── 1. Category breakdown ──────────────────────────────────────────────────
  const categoryTotals = {};
  const categoryMerchantCount = {};

  for (const t of transactions) {
    const cat = t.category || "Review Needed";
    const amount = Number(t.amount) || 0;

    if (t.type === "expense") {
      categoryTotals[cat] = (categoryTotals[cat] || 0) + amount;
    }

    // Count merchant occurrences
    if (t.merchant) {
      const key = `${cat}|${t.merchant}`;
      categoryMerchantCount[key] = (categoryMerchantCount[key] || 0) + 1;
    }
  }

  // ── 2. Top expense category ────────────────────────────────────────────────
  const sortedCategories = Object.entries(categoryTotals).sort(
    ([, a], [, b]) => b - a
  );

  if (sortedCategories.length > 0) {
    const [topCat, topAmt] = sortedCategories[0];
    insights.push(
      `🏆 Your biggest spending category was <strong>${topCat}</strong> at ${fmt(topAmt)}.`
    );
  }

  // ── 3. Top merchant inside top category ───────────────────────────────────
  if (sortedCategories.length > 0) {
    const [topCat] = sortedCategories[0];
    const merchantsInTopCat = Object.entries(categoryMerchantCount)
      .filter(([key]) => key.startsWith(`${topCat}|`))
      .map(([key, count]) => ({ merchant: key.split("|")[1], count }))
      .sort((a, b) => b.count - a.count);

    if (merchantsInTopCat.length > 0) {
      const top = merchantsInTopCat[0];
      insights.push(
        `📍 <strong>${top.merchant}</strong> was your most-used merchant in ${topCat} (${top.count} transaction${top.count > 1 ? "s" : ""}).`
      );
    }
  }

  // ── 4. Income vs expense ratio ─────────────────────────────────────────────
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + Number(t.amount), 0);

  if (totalIncome > 0 && totalExpense > 0) {
    const ratio = ((totalExpense / totalIncome) * 100).toFixed(0);
    insights.push(
      `💸 You spent <strong>${ratio}%</strong> of your imported income (${fmt(totalExpense)} of ${fmt(totalIncome)}).`
    );
  }

  // ── 5. Review Needed count ─────────────────────────────────────────────────
  const reviewCount = transactions.filter(
    (t) => t.category === "Review Needed"
  ).length;

  if (reviewCount > 0) {
    insights.push(
      `⚠️ <strong>${reviewCount}</strong> transaction${reviewCount > 1 ? "s" : ""} could not be auto-categorized and may need your review.`
    );
  }

  // ── 6. Second category callout ─────────────────────────────────────────────
  if (sortedCategories.length > 1) {
    const [secondCat, secondAmt] = sortedCategories[1];
    insights.push(
      `📦 ${secondCat} was your second-highest expense at ${fmt(secondAmt)}.`
    );
  }

  return insights.slice(0, 5); // cap at 5
}

module.exports = { generateInsights };
