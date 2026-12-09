/**
 * aiCategorizer.js
 *
 * Architecture-ready Gemini API integration for AI-assisted categorization.
 * Automatically DISABLED when GEMINI_API_KEY is absent from .env.
 *
 * To enable:
 *   1. Add GEMINI_API_KEY=your_key to client/server/.env
 *   2. Run: npm install @google/generative-ai
 *   3. This file will activate automatically — no other changes needed.
 */

const VALID_CATEGORIES = [
  "Food", "Travel", "Shopping", "Health",
  "Entertainment", "Utilities", "Finance", "Income",
  "Investment", "Review Needed",
];

/**
 * Attempt to classify a transaction description using Gemini.
 * Returns a category string, or "Review Needed" on any failure / missing key.
 *
 * @param {string} rawDescription
 * @param {number} amount
 * @returns {Promise<string>}
 */
async function aiCategorize(rawDescription, amount) {
  const apiKey = process.env.GEMINI_API_KEY;

  // ── Graceful no-op when key is missing ────────────────────────────────────
  if (!apiKey) {
    return "Review Needed";
  }

  try {
    // Lazy-require so the package is optional (won't crash if not installed)
    const { GoogleGenerativeAI } = require("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `Classify this bank transaction into exactly one of these categories:
Food, Travel, Shopping, Health, Entertainment, Utilities, Finance, Income, Investment, Other

Description: ${rawDescription}
Amount: ${amount}

Return the category name only. No explanation.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    // Validate the response is one of the known categories
    const matched = VALID_CATEGORIES.find(
      (c) => c.toLowerCase() === text.toLowerCase()
    );

    return matched || "Review Needed";
  } catch (err) {
    // Never crash the import pipeline due to AI errors
    console.warn("[aiCategorizer] Gemini call failed:", err.message);
    return "Review Needed";
  }
}

/**
 * Whether AI categorization is currently active.
 */
function isAiEnabled() {
  return Boolean(process.env.GEMINI_API_KEY);
}

module.exports = { aiCategorize, isAiEnabled };
