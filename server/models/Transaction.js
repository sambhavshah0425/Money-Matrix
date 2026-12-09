const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    paymentMode: {
      type: String,
      trim: true,
      default: "Bank",
    },

    date: {
      type: Date,
      default: Date.now,
    },

    // ── Import-only fields (all optional) ────────────────────────────
    merchant: {
      type: String,
      trim: true,
    },

    rawDescription: {
      type: String,
      trim: true,
    },

    importBatchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ImportHistory",
    },

    confidence: {
      type: Number,
      min: 0,
      max: 1,
    },
  },
  {
    timestamps: true,
  }
);

transactionSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
