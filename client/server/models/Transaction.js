const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["income", "expense"], // 🔥 restrict values
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    description: {
      type: String,
    },

    date: {
      type: Date,
      default: Date.now, // ✅ your main date field
    },

    // ── Import-only fields (all optional) ────────────────────────────
    merchant: {
      type: String, // Clean merchant name e.g. "Amazon"
    },

    rawDescription: {
      type: String, // Full bank text e.g. "AMAZON PAY INDIA PVT LTD"
    },

    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportHistory", // links back to the import batch
    },

    confidence: {
      type: Number,
      min: 0,
      max: 1, // 0–1 parse confidence score
    },
  },
  {
    timestamps: true, // 🔥 adds createdAt + updatedAt (bonus)
  }
);

module.exports = mongoose.model("Transaction", transactionSchema);