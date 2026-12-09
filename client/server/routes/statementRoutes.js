const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const authMiddleware = require("../middleware/authMiddleware");

const uploadsDir = path.join(__dirname, "../uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const {
  uploadStatement,
  importTransactions,
  getHistory,
  deleteBatch,
  retryWithPassword,
} = require("../controllers/statementController");

// ── Multer configuration ───────────────────────────────────────────────────────
const ALLOWED_MIMES = new Set([
  "application/pdf",
  "text/csv",
  "text/plain",                     // some systems send CSV as text/plain
  "application/vnd.ms-excel",       // .xls
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx
]);

const ALLOWED_EXTS = new Set([".pdf", ".csv", ".xlsx", ".xls"]);

const UPLOAD_DIR = path.join(__dirname, "../uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    fs.mkdirSync(uploadsDir, { recursive: true });
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_MIMES.has(file.mimetype) || ALLOWED_EXTS.has(ext)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Unsupported file type: ${file.mimetype}. Please upload a PDF, CSV, or XLSX file.`
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});

// ── Routes ────────────────────────────────────────────────────────────────────

// Upload & parse — returns transaction preview (nothing saved)
router.post(
  "/upload",
  authMiddleware,
  (req, res, next) =>
    upload.single("statement")(req, res, (err) => {
      // Return JSON (not an HTML 500) so the UI can show the real reason
      if (err) return res.status(400).json({ message: err.message || "Upload failed." });
      next();
    }),
  uploadStatement
);

// Retry parse with password for protected PDFs (no file re-upload needed)
router.post(
  "/retry-with-password",
  authMiddleware,
  retryWithPassword
);

// Confirm import — saves transactions to DB
router.post(
  "/import",
  authMiddleware,
  importTransactions
);

// Import history — list past batches for this user
router.get(
  "/history",
  authMiddleware,
  getHistory
);

// Delete a batch and all its transactions
router.delete(
  "/:id",
  authMiddleware,
  deleteBatch
);

// ── Multer error handler ───────────────────────────────────────────────────────
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "File too large. Maximum size is 10 MB." });
    }
    return res.status(400).json({ message: err.message });
  }
  if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
});

module.exports = router;