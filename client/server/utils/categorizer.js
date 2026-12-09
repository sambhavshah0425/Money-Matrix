/**
 * categorizer.js
 *
 * Maps a raw bank description or merchant name to a spending category.
 * Falls back to "Review Needed" so users can confirm ambiguous transactions.
 */

const RULES = {
  Food: [
    "swiggy", "zomato", "blinkit", "bigbasket", "dunzo", "grofers", "zepto",
    "instamart", "dominos", "domino", "mcdonald", "kfc", "pizza hut", "burger king",
    "starbucks", "chai point", "haldiram", "amul", "restaurant", "dining",
    "cafe", "bakery", "canteen", "mess", "food", "grocery", "supermarket",
  ],

  Travel: [
    "uber", "ola", "rapido", "irctc", "redbus", "makemytrip",
    "goibibo", "indigo", "spicejet", "air india", "vistara", "akasa",
    "yatra", "metro", "bus", "cab", "taxi", "flight", "train", "railway",
    "auto", "petrol", "diesel", "fuel", "hpcl", "bpcl", "iocl", "fastag", "toll",
  ],

  Shopping: [
    "amazon", "flipkart", "myntra", "meesho", "nykaa", "ajio",
    "snapdeal", "tatacliq", "reliance", "d-mart", "dmart", "croma",
    "shoppers stop", "lifestyle", "max fashion", "zara", "h&m",
    "ikea", "decathlon", "apple store", "mall",
  ],

  Entertainment: [
    "netflix", "spotify", "prime video", "amazon prime", "hotstar",
    "zee5", "sony liv", "jiocinema", "youtube", "bookmyshow",
    "pvr", "inox", "gaming", "steam", "playstation", "xbox", "discord",
  ],

  Health: [
    "apollo", "netmeds", "pharmeasy", "1mg", "medplus", "practo",
    "cult.fit", "cultfit", "lybrate", "hospital", "clinic",
    "pharmacy", "medical", "health", "doctor", "lab", "diagnostics", "chemist",
  ],

  Utilities: [
    "airtel", "jio", "bsnl", "vodafone", "vi ", "idea",
    "bescom", "tata power", "msedcl", "electricity", "water bill",
    "gas", "broadband", "internet", "wifi", "mobile recharge", "recharge",
    "dth", "tatasky", "tata play", "dish tv", "rent", "maintenance",
  ],

  Investment: [
    "zerodha", "groww", "upstox", "angel one", "kite", "kuvera",
    "coin by zerodha", "mutual fund", "sip", "ppf", "nps", "demat", "stocks",
  ],

  Finance: [
    "insurance", "emi", "loan", "credit card", "hdfc bank", "icici bank",
    "sbi", "axis bank", "kotak", "policy", "premium", "lic", "bajaj",
    "birla", "fd", "rd", "cred ", "atm", "bank charges", "tax",
  ],

  Income: [
    "salary", "sal ", "credited", "payroll", "freelance",
    "refund", "interest", "dividend", "bonus",
    "reimbursement", "cashback", "commission", "stipend",
  ],
};

function categorize(description) {
  if (!description) return "Review Needed";

  const text = String(description).toLowerCase();

  for (const [category, keywords] of Object.entries(RULES)) {
    if (keywords.some((kw) => text.includes(kw))) {
      return category;
    }
  }

  return "Review Needed";
}

module.exports = categorize;
