/**
 * duplicateDetector.js
 *
 * Checks a list of candidate transactions against existing DB records
 * for the same user. A transaction is a duplicate if it matches on:
 *   - userId
 *   - date (same calendar day)
 *   - amount (exact)
 *   - normalised rawDescription (lowercased, whitespace-collapsed)
 */

const Transaction = require("../models/Transaction");

/**
 * Normalise a description string for comparison.
 * Strips extra whitespace, lowercases, removes common noise.
 */
function normaliseDesc(str) {
  if (!str) return "";
  return str
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Build a unique fingerprint key for a transaction.
 */
function fingerprint(userId, date, amount, rawDescription) {
  const day = new Date(date).toISOString().split("T")[0];
  return `${userId}|${day}|${amount}|${normaliseDesc(rawDescription)}`;
}

/**
 * Split candidate transactions into toImport and skipped arrays.
 *
 * @param {string} userId
 * @param {Array}  candidates  — normalised transaction objects from parser
 * @returns {{ toImport: Array, skipped: Array }}
 */
async function detectDuplicates(userId, candidates) {
  if (!candidates || candidates.length === 0) {
    return { toImport: [], skipped: [] };
  }

  // Build the date range of the candidates
  const dates = candidates.map((c) => new Date(c.date));
  const minDate = new Date(Math.min(...dates));
  const maxDate = new Date(Math.max(...dates));

  // Fetch only existing transactions in that date window for speed
  const existing = await Transaction.find({
    userId,
    date: { $gte: minDate, $lte: new Date(maxDate.getTime() + 86400000) },
  }).lean();

  // Build a set of existing fingerprints
  const existingSet = new Set(
    existing.map((t) =>
      fingerprint(userId, t.date, t.amount, t.rawDescription || t.description)
    )
  );

  const toImport = [];
  const skipped = [];

  // Also deduplicate within the candidate list itself
  const candidateSet = new Set();

  for (const candidate of candidates) {
    const key = fingerprint(
      userId,
      candidate.date,
      candidate.amount,
      candidate.rawDescription
    );

    if (existingSet.has(key) || candidateSet.has(key)) {
      skipped.push(candidate);
    } else {
      candidateSet.add(key);
      toImport.push(candidate);
    }
  }

  return { toImport, skipped };
}

module.exports = { detectDuplicates };
