/**
 * statementController.js
 *
 * Thin orchestration layer — delegates all business logic to services.
 *
 * Routes:
 *   POST   /api/statements/upload   → parse file, return preview
 *   POST   /api/statements/import   → deduplicate, save, return summary
 *   GET    /api/statements/history  → list past import batches
 *   DELETE /api/statements/:id      → delete batch + all its transactions
 */

const Transaction = require("../models/Transaction");
const ImportHistory = require("../models/ImportHistory");
const { parseStatement } = require("../services/statementParser");
const { detectDuplicates } = require("../services/duplicateDetector");
const { generateInsights } = require("../services/insightService");

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/statements/upload
// Parses the uploaded file and returns a transaction preview (nothing saved yet)
// ─────────────────────────────────────────────────────────────────────────────
const uploadStatement = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded." });
    }

    // Optional PDF password sent as multipart field or query param
    const pdfPassword = req.body.pdfPassword || req.query.pdfPassword || null;

    const transactions = await parseStatement(
      req.file.path,
      req.file.mimetype,
      req.file.originalname,
      pdfPassword
    );

    if (transactions.length === 0) {
      return res.status(422).json({
        message:
          "No transactions could be extracted from this file. " +
          "Please check the file format and try again.",
      });
    }

    // Build a quick summary for the preview header
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    const reviewNeeded = transactions.filter(
      (t) => t.category === "Review Needed"
    ).length;

    return res.json({
      success: true,
      transactions,
      summary: {
        total: transactions.length,
        totalIncome,
        totalExpense,
        reviewNeeded,
      },
    });
  } catch (error) {
    console.error("[uploadStatement]", error);

    // Password-protected PDF — ask the frontend to prompt for a password
    if (error.code === "PDF_PASSWORD_REQUIRED") {
      return res.status(422).json({
        message: error.message,
        requiresPassword: true,
        // Return the saved file path so the client can retry without re-uploading
        savedFilePath: req.file?.path || null,
        savedFileName: req.file?.originalname || null,
        savedFileMime: req.file?.mimetype || null,
      });
    }

    return res.status(500).json({
      message: error.message || "Failed to parse statement.",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/statements/import
// Deduplicates, saves transactions, creates ImportHistory, generates insights
// ─────────────────────────────────────────────────────────────────────────────
const importTransactions = async (req, res) => {
  try {
    const { transactions, fileName, fileType } = req.body;

    if (!Array.isArray(transactions) || transactions.length === 0) {
      return res.status(400).json({ message: "No transactions to import." });
    }

    const userId = req.user.id;
    const validFileType = ["pdf", "csv", "xlsx", "xls"].includes(String(fileType).toLowerCase())
      ? String(fileType).toLowerCase()
      : "csv";

    const normalizedInput = transactions
      .filter((t) => Number(t.amount) > 0)
      .map((t) => ({
        ...t,
        type: t.type === "income" ? "income" : "expense",
        amount: Number(t.amount),
        category: t.category || "Review Needed",
        merchant: (t.merchant || "").trim(),
        rawDescription: (t.rawDescription || t.description || "").trim(),
      }));

    // 1. Deduplicate against existing DB records
    const { toImport, skipped } = await detectDuplicates(userId, normalizedInput);

    if (toImport.length === 0) {
      return res.json({
        success: true,
        imported: 0,
        skipped: skipped.length,
        insights: ["ℹ️ All transactions in this file already exist in your account — nothing new was imported."],
        summary: { totalIncome: 0, totalExpense: 0, topCategory: "" },
        batchId: null,
      });
    }

    // 2. Prepare documents for insertion
    const batchTag = `batch_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const docs = toImport.map((t) => ({
      userId,
      type: t.type,
      amount: Number(t.amount),
      category: t.category,
      description: t.merchant || t.rawDescription || t.category,
      merchant: t.merchant,
      rawDescription: t.rawDescription,
      paymentMode: "Bank",
      date: t.date ? new Date(t.date) : new Date(),
      confidence: t.confidence,
    }));

    // 3. Create ImportHistory first to get the _id
    const totalIncome = toImport
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const totalExpense = toImport
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);

    // Top category by expense amount
    const catTotals = {};
    toImport.forEach((t) => {
      if (t.type === "expense") {
        catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
      }
    });
    const topCategory =
      Object.entries(catTotals).sort(([, a], [, b]) => b - a)[0]?.[0] || "";

    const historyDoc = await ImportHistory.create({
      userId,
      batchId: batchTag,
      fileName: fileName || "statement",
      fileType: validFileType,
      importedCount: toImport.length,
      skippedCount: skipped.length,
      totalAmount: totalIncome + totalExpense,
      totalIncome,
      totalExpense,
      topCategory,
      transactionIds: [], // filled after insert
    });

    // 4. Insert transactions with importBatchId
    const docsWithBatch = docs.map((d) => ({
      ...d,
      importBatchId: historyDoc._id,
    }));
    const inserted = await Transaction.insertMany(docsWithBatch);

    // 5. Update history with the actual transaction IDs
    historyDoc.transactionIds = inserted.map((t) => t._id);
    await historyDoc.save();

    // 6. Generate spending insights
    const insights = generateInsights(inserted.map((t) => t.toObject()));

    return res.json({
      success: true,
      imported: inserted.length,
      skipped: skipped.length,
      insights,
      batchId: historyDoc._id,
      summary: {
        totalIncome,
        totalExpense,
        topCategory,
        total: inserted.length,
      },
    });
  } catch (error) {
    console.error("[importTransactions]", error);
    return res.status(500).json({ message: "Import failed. Please try again." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/statements/history
// Returns all import batches for the authenticated user, newest first
// ─────────────────────────────────────────────────────────────────────────────
const getHistory = async (req, res) => {
  try {
    const history = await ImportHistory.find({ userId: req.user.id })
      .sort({ uploadedAt: -1 })
      .lean();

    return res.json({ success: true, history });
  } catch (error) {
    console.error("[getHistory]", error);
    return res.status(500).json({ message: "Failed to fetch import history." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /api/statements/:id
// Deletes an import batch and ALL transactions associated with it
// ─────────────────────────────────────────────────────────────────────────────
const deleteBatch = async (req, res) => {
  try {
    const batch = await ImportHistory.findById(req.params.id);

    if (!batch) {
      return res.status(404).json({ message: "Import batch not found." });
    }

    // Ownership check
    if (batch.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized." });
    }

    // Delete all transactions belonging to this batch
    const { deletedCount } = await Transaction.deleteMany({
      importBatchId: batch._id,
    });

    // Remove the history record
    await ImportHistory.deleteOne({ _id: batch._id });

    return res.json({
      success: true,
      deletedTransactions: deletedCount,
      message: `Batch deleted. ${deletedCount} transaction(s) removed.`,
    });
  } catch (error) {
    console.error("[deleteBatch]", error);
    return res.status(500).json({ message: "Failed to delete batch." });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/statements/retry-with-password
// Re-parses a previously saved (password-protected) PDF with a user-supplied password
// ─────────────────────────────────────────────────────────────────────────────
const retryWithPassword = async (req, res) => {
  const fs = require("fs");
  try {
    const { savedFilePath, savedFileName, savedFileMime, pdfPassword } = req.body;

    if (!savedFilePath || !pdfPassword) {
      return res.status(400).json({
        message: "savedFilePath and pdfPassword are required.",
      });
    }

    // Security: ensure the file is strictly inside the uploads directory
    const path = require("path");
    const uploadsDir = path.resolve(__dirname, "../uploads");
    const resolvedPath = path.resolve(savedFilePath);
    if (!resolvedPath.startsWith(uploadsDir + path.sep)) {
      return res.status(403).json({ message: "Invalid file path." });
    }

    if (!fs.existsSync(resolvedPath)) {
      return res.status(404).json({
        message: "Saved file not found. Please re-upload the PDF.",
      });
    }

    const transactions = await parseStatement(
      resolvedPath,
      savedFileMime || "application/pdf",
      savedFileName || "statement.pdf",
      pdfPassword
    );

    if (transactions.length === 0) {
      return res.status(422).json({
        message: "No transactions could be extracted. The password may be incorrect, or the PDF format is not supported.",
      });
    }

    const totalIncome = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    const reviewNeeded = transactions.filter((t) => t.category === "Review Needed").length;

    return res.json({
      success: true,
      transactions,
      summary: { total: transactions.length, totalIncome, totalExpense, reviewNeeded },
    });
  } catch (error) {
    console.error("[retryWithPassword]", error);

    if (error.code === "PDF_PASSWORD_REQUIRED") {
      return res.status(422).json({
        message: "Incorrect password. Please try again.",
        requiresPassword: true,
        savedFilePath: req.body.savedFilePath,
        savedFileName: req.body.savedFileName,
        savedFileMime: req.body.savedFileMime,
      });
    }

    return res.status(500).json({ message: error.message || "Failed to parse PDF." });
  }
};

module.exports = {
  uploadStatement,
  importTransactions,
  getHistory,
  deleteBatch,
  retryWithPassword,
};