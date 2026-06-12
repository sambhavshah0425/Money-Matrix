/**
 * merchantDetector.js
 *
 * Maps raw bank description strings to clean, human-readable merchant names.
 * Falls back to extracting the first meaningful word from the description.
 */

// ── Static lookup table ────────────────────────────────────────────────────────
const MERCHANT_MAP = [
  // Food & Grocery
  { pattern: /swiggy/i,      merchant: "Swiggy" },
  { pattern: /zomato/i,      merchant: "Zomato" },
  { pattern: /blinkit/i,     merchant: "Blinkit" },
  { pattern: /grofers/i,     merchant: "Blinkit" },
  { pattern: /bigbasket/i,   merchant: "BigBasket" },
  { pattern: /dunzo/i,       merchant: "Dunzo" },
  { pattern: /domino/i,      merchant: "Dominos" },
  { pattern: /mcdonald/i,    merchant: "McDonald's" },
  { pattern: /kfc/i,         merchant: "KFC" },
  { pattern: /pizza hut/i,   merchant: "Pizza Hut" },
  { pattern: /burger king/i, merchant: "Burger King" },
  { pattern: /starbucks/i,   merchant: "Starbucks" },
  { pattern: /chai point/i,  merchant: "Chai Point" },

  // Travel & Transport
  { pattern: /uber/i,        merchant: "Uber" },
  { pattern: /ola\b/i,       merchant: "Ola" },
  { pattern: /rapido/i,      merchant: "Rapido" },
  { pattern: /irctc/i,       merchant: "IRCTC" },
  { pattern: /redbus/i,      merchant: "RedBus" },
  { pattern: /makemytrip/i,  merchant: "MakeMyTrip" },
  { pattern: /goibibo/i,     merchant: "Goibibo" },
  { pattern: /indigo/i,      merchant: "IndiGo" },
  { pattern: /spicejet/i,    merchant: "SpiceJet" },
  { pattern: /air india/i,   merchant: "Air India" },
  { pattern: /yatra/i,       merchant: "Yatra" },

  // Shopping
  { pattern: /amazon/i,      merchant: "Amazon" },
  { pattern: /flipkart/i,    merchant: "Flipkart" },
  { pattern: /myntra/i,      merchant: "Myntra" },
  { pattern: /meesho/i,      merchant: "Meesho" },
  { pattern: /nykaa/i,       merchant: "Nykaa" },
  { pattern: /ajio/i,        merchant: "Ajio" },
  { pattern: /snapdeal/i,    merchant: "Snapdeal" },
  { pattern: /tatacliq/i,    merchant: "TataCliQ" },
  { pattern: /reliance/i,    merchant: "Reliance" },

  // Entertainment
  { pattern: /netflix/i,     merchant: "Netflix" },
  { pattern: /spotify/i,     merchant: "Spotify" },
  { pattern: /prime video/i, merchant: "Prime Video" },
  { pattern: /amazon prime/i,merchant: "Amazon Prime" },
  { pattern: /hotstar/i,     merchant: "Hotstar" },
  { pattern: /zee5/i,        merchant: "Zee5" },
  { pattern: /sony liv/i,    merchant: "Sony LIV" },
  { pattern: /jiocinema/i,   merchant: "JioCinema" },
  { pattern: /youtube/i,     merchant: "YouTube" },

  // Health
  { pattern: /apollo/i,      merchant: "Apollo" },
  { pattern: /netmeds/i,     merchant: "Netmeds" },
  { pattern: /pharmeasy/i,   merchant: "PharmEasy" },
  { pattern: /1mg/i,         merchant: "1mg" },
  { pattern: /medplus/i,     merchant: "MedPlus" },
  { pattern: /practo/i,      merchant: "Practo" },
  { pattern: /cult\.fit/i,   merchant: "Cult.fit" },

  // Utilities & Telecom
  { pattern: /airtel/i,      merchant: "Airtel" },
  { pattern: /jio\b/i,       merchant: "Jio" },
  { pattern: /bsnl/i,        merchant: "BSNL" },
  { pattern: /vodafone/i,    merchant: "Vodafone" },
  { pattern: /vi\b/i,        merchant: "Vi" },
  { pattern: /bescom/i,      merchant: "BESCOM" },
  { pattern: /tata power/i,  merchant: "Tata Power" },
  { pattern: /msedcl/i,      merchant: "MSEDCL" },
  { pattern: /electricity/i, merchant: "Electricity Board" },

  // Finance / Banks
  { pattern: /hdfc/i,        merchant: "HDFC Bank" },
  { pattern: /icici/i,       merchant: "ICICI Bank" },
  { pattern: /sbi\b/i,       merchant: "SBI" },
  { pattern: /axis bank/i,   merchant: "Axis Bank" },
  { pattern: /kotak/i,       merchant: "Kotak Bank" },
  { pattern: /paytm/i,       merchant: "Paytm" },
  { pattern: /phonepe/i,     merchant: "PhonePe" },
  { pattern: /gpay/i,        merchant: "Google Pay" },
  { pattern: /google pay/i,  merchant: "Google Pay" },
  { pattern: /razorpay/i,    merchant: "Razorpay" },
];

// ── Noise words to strip when falling back ─────────────────────────────────────
const NOISE_WORDS = new Set([
  "pvt", "ltd", "private", "limited", "india", "pay", "payment",
  "services", "solutions", "technologies", "tech", "systems",
  "upi", "imps", "neft", "rtgs", "trf", "transfer", "cr", "dr",
  "ref", "no", "from", "to", "by", "via", "bank",
]);

/**
 * Detect a clean merchant name from a raw bank description.
 * @param {string} rawDescription
 * @returns {string} clean merchant name, or best-effort extracted word
 */
function detectMerchant(rawDescription) {
  if (!rawDescription) return "Unknown";

  // 1. Try lookup table first (highest confidence)
  for (const { pattern, merchant } of MERCHANT_MAP) {
    if (pattern.test(rawDescription)) return merchant;
  }

  // 2. Fallback: extract first meaningful word (skip noise & numbers)
  const words = rawDescription
    .replace(/[^a-zA-Z\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.toLowerCase())
    .filter((w) => w.length > 2 && !NOISE_WORDS.has(w));

  if (words.length > 0) {
    // Title-case the first meaningful word
    return words[0].charAt(0).toUpperCase() + words[0].slice(1);
  }

  return "Unknown";
}

module.exports = { detectMerchant };
