const Budget = require("../models/Budget");

exports.getBudgets = async (req, res) => {
  try {
    const query = { userId: req.user.id };
    if (req.query.month) {
      query.$or = [{ month: req.query.month }, { month: null }];
    }
    const budgets = await Budget.find(query).sort({ category: 1 }).lean();
    return res.json({ success: true, budgets });
  } catch (err) {
    console.error("[getBudgets]", err.message);
    return res.status(500).json({ message: "Failed to fetch budgets." });
  }
};

exports.upsertBudget = async (req, res) => {
  try {
    const { category, limit, month = null } = req.body;

    if (!category || !String(category).trim()) {
      return res.status(400).json({ message: "Category is required." });
    }

    const numLimit = Number(limit);
    if (!Number.isFinite(numLimit) || numLimit <= 0) {
      return res.status(400).json({ message: "Budget limit must be greater than 0." });
    }

    const cleanCategory = String(category).trim();
    const cleanMonth = month ? String(month).trim() : null;

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user.id, category: cleanCategory, month: cleanMonth },
      { $set: { limit: numLimit } },
      { new: true, upsert: true, runValidators: true }
    );

    return res.json({ success: true, budget });
  } catch (err) {
    console.error("[upsertBudget]", err.message);
    return res.status(500).json({ message: "Failed to save budget." });
  }
};

exports.deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findById(req.params.id);
    if (!budget) {
      return res.status(404).json({ message: "Budget not found." });
    }
    if (budget.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized." });
    }
    await budget.deleteOne();
    return res.json({ success: true, message: "Budget deleted." });
  } catch (err) {
    console.error("[deleteBudget]", err.message);
    return res.status(500).json({ message: "Failed to delete budget." });
  }
};
