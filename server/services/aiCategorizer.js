/**
 * aiCategorizer.js
 *
 * Optional Gemini API integration for AI-assisted categorization.
 * Automatically disabled when GEMINI_API_KEY is absent from .env.
 */

const VALID_CATEGORIES = [
  "Food", "Travel", "Shopping", "Health",
  "Entertainment", "Utilities", "Finance", "Income",
  "Investment", "Other", "Review Needed",
];

async function aiCategorize(rawDescription, amount) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return "Review Needed";

  try {
    const { GoogleGenerativeAI } = require("@google/generative-ai");
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Classify this bank transaction into exactly one of these categories:
Food, Travel, Shopping, Health, Entertainment, Utilities, Finance, Income, Investment, Other

Description: ${rawDescription}
Amount: ${amount}

Return the category name only. No explanation.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();

    const matched = VALID_CATEGORIES.find(
      (c) => c.toLowerCase() === text.toLowerCase()
    );

    return matched || "Review Needed";
  } catch (err) {
    console.warn("[aiCategorizer] Gemini call failed:", err.message);
    return "Review Needed";
  }
}

function isAiEnabled() {
  return Boolean(process.env.GEMINI_API_KEY);
}

module.exports = { aiCategorize, isAiEnabled };
