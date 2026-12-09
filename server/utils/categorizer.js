/**
 * categorizer.js  (expanded, replaces the original)
 *
 * Maps a raw bank description or merchant name to a spending category.
 * Falls back to "Review Needed" (never "Others") so users can correct
 * ambiguous transactions in the preview UI.
 */

const RULES = {
  Food: [
    "swiggy", "zomato", "blinkit", "bigbasket", "dunzo", "grofers",
    "dominos", "domino", "mcdonald", "kfc", "pizza hut", "burger king",
    "starbucks", "chai point", "haldiram", "amul", "restaurant",
    "cafe", "bakery", "canteen", "mess", "food",
  ],

  Travel: [
    "uber", "ola", "rapido", "irctc", "redbus", "makemytrip",
    "goibibo", "indigo", "spicejet", "air india", "vistara",
    "yatra", "metro", "bus", "cab", "taxi", "flight", "train",
    "auto", "petrol", "diesel", "fuel", "toll",
  ],

  Shopping: [
    "amazon", "flipkart", "myntra", "meesho", "nykaa", "ajio",
    "snapdeal", "tatacliq", "reliance", "d-mart", "dmart",
    "shoppers stop", "lifestyle", "max fashion", "zara", "h&m",
    "ikea", "decathlon",
  ],

  Entertainment: [
    "netflix", "spotify", "prime video", "amazon prime", "hotstar",
    "zee5", "sony liv", "jiocinema", "youtube", "bookmyshow",
    "pvr", "inox", "gaming", "steam", "pubg", "discord",
  ],

  Health: [
    "apollo", "netmeds", "pharmeasy", "1mg", "medplus", "practo",
    "cult.fit", "cultfit", "lybrate", "hospital", "clinic",
    "pharmacy", "medical", "health", "doctor", "lab", "diagnostics",
  ],

  Utilities: [
    "airtel", "jio", "bsnl", "vodafone", "vi", "idea",
    "bescom", "tata power", "msedcl", "electricity", "water",
    "gas", "broadband", "internet", "mobile recharge", "recharge",
    "dth", "tatasky", "dish tv",
  ],

  Finance: [
    "insurance", "emi", "loan", "credit card", "hdfc bank", "icici bank",
    "sbi", "axis bank", "kotak", "mutual fund", "sip", "policy",
    "premium", "lic", "bajaj", "birla", "investment", "fd", "rd",
  ],

  Income: [
    "salary", "sal ", "credited", "credit", "payroll",
    "freelance", "refund", "interest", "dividend", "bonus",
    "reimbursement", "cashback", "commission",
  ],
};

/**
 * Categorize a raw description into a spending category.
 * @param {string} description
 * @returns {string} category name or "Review Needed"
 */
function categorize(description) {
  if (!description) return "Review Needed";

  const text = description.toLowerCase();

  for (const [category, keywords] of Object.entries(RULES)) {
    if (keywords.some((kw) => text.includes(kw))) {
      return category;
    }
  }

  return "Review Needed";
}

module.exports = categorize;