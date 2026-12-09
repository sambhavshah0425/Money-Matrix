const Transaction = require("../models/Transaction");

function pctChange(current, previous) {
  if (!previous || previous === 0) return null;
  return Number((((current - previous) / Math.abs(previous)) * 100).toFixed(1));
}

// ADD TRANSACTION
exports.addTransaction = async (req, res) => {
  try {
    const { type, amount, category, description, date, paymentMode, merchant } = req.body;

    if (!["income", "expense"].includes(type)) {
      return res.status(400).json({ message: "Transaction type must be 'income' or 'expense'." });
    }

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      return res.status(400).json({ message: "Amount must be a positive number." });
    }

    if (!category || !String(category).trim()) {
      return res.status(400).json({ message: "Category is required." });
    }

    const parsedDate = date ? new Date(date) : new Date();
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "Invalid transaction date." });
    }

    const cleanDesc = description ? String(description).trim() : "";
    const cleanMerchant = merchant ? String(merchant).trim() : cleanDesc;

    const transaction = new Transaction({
      userId: req.user.id,
      type,
      amount: numAmount,
      category: String(category).trim(),
      description: cleanDesc,
      merchant: cleanMerchant || undefined,
      paymentMode: paymentMode ? String(paymentMode).trim() : "Cash",
      date: parsedDate,
    });

    await transaction.save();
    return res.status(201).json(transaction);
  } catch (err) {
    console.error("[addTransaction]", err.message);
    return res.status(500).json({ message: "Failed to add transaction." });
  }
};

// UPDATE TRANSACTION
exports.updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    if (transaction.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized." });
    }

    const { type, amount, category, description, date, paymentMode, merchant } = req.body;

    if (type !== undefined) {
      if (!["income", "expense"].includes(type)) {
        return res.status(400).json({ message: "Invalid transaction type." });
      }
      transaction.type = type;
    }

    if (amount !== undefined) {
      const numAmount = Number(amount);
      if (!Number.isFinite(numAmount) || numAmount <= 0) {
        return res.status(400).json({ message: "Amount must be a positive number." });
      }
      transaction.amount = numAmount;
    }

    if (category !== undefined) {
      const cleanCat = String(category).trim();
      if (!cleanCat) {
        return res.status(400).json({ message: "Category cannot be empty." });
      }
      transaction.category = cleanCat;
    }

    if (description !== undefined) {
      transaction.description = String(description).trim();
    }

    if (merchant !== undefined) {
      transaction.merchant = String(merchant).trim();
    }

    if (paymentMode !== undefined) {
      transaction.paymentMode = String(paymentMode).trim();
    }

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({ message: "Invalid date." });
      }
      transaction.date = parsedDate;
    }

    await transaction.save();
    return res.json(transaction);
  } catch (err) {
    console.error("[updateTransaction]", err.message);
    return res.status(500).json({ message: "Failed to update transaction." });
  }
};

// DELETE TRANSACTION
exports.deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    if (transaction.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized." });
    }

    await transaction.deleteOne();
    return res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("[deleteTransaction]", err.message);
    return res.status(500).json({ message: "Failed to delete transaction." });
  }
};

// GET USER TRANSACTIONS
exports.getTransactions = async (req, res) => {
  try {
    const query = { userId: req.user.id };

    if (req.query.type && ["income", "expense"].includes(req.query.type)) {
      query.type = req.query.type;
    }
    if (req.query.category) {
      query.category = req.query.category;
    }
    if (req.query.month && /^\d{4}-\d{2}$/.test(req.query.month)) {
      const [year, month] = req.query.month.split("-").map(Number);
      const start = new Date(Date.UTC(year, month - 1, 1));
      const end = new Date(Date.UTC(year, month, 1));
      query.date = { $gte: start, $lt: end };
    }

    const transactions = await Transaction.find(query)
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return res.json(transactions);
  } catch (err) {
    console.error("[getTransactions]", err.message);
    return res.status(500).json({ message: "Failed to fetch transactions." });
  }
};

// GET SUMMARY (all-time + current month vs previous month)
exports.getSummary = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user.id }).lean();

    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth();
    const prevDate = new Date(curYear, curMonth - 1, 1);
    const prevYear = prevDate.getFullYear();
    const prevMonth = prevDate.getMonth();

    let totalIncome = 0;
    let totalExpense = 0;
    let monthIncome = 0;
    let monthExpense = 0;
    let prevMonthIncome = 0;
    let prevMonthExpense = 0;

    for (const t of transactions) {
      const amt = Number(t.amount) || 0;
      const d = new Date(t.date || t.createdAt);
      const y = d.getFullYear();
      const m = d.getMonth();

      if (t.type === "income") {
        totalIncome += amt;
        if (y === curYear && m === curMonth) monthIncome += amt;
        if (y === prevYear && m === prevMonth) prevMonthIncome += amt;
      } else {
        totalExpense += amt;
        if (y === curYear && m === curMonth) monthExpense += amt;
        if (y === prevYear && m === prevMonth) prevMonthExpense += amt;
      }
    }

    const balance = totalIncome - totalExpense;
    const monthSavings = monthIncome - monthExpense;
    const prevMonthSavings = prevMonthIncome - prevMonthExpense;

    return res.json({
      totalIncome,
      totalExpense,
      balance,
      monthIncome,
      monthExpense,
      monthSavings,
      prevMonthIncome,
      prevMonthExpense,
      prevMonthSavings,
      incomeChangePct: pctChange(monthIncome, prevMonthIncome),
      expenseChangePct: pctChange(monthExpense, prevMonthExpense),
      savingsChangePct: pctChange(monthSavings, prevMonthSavings),
      transactionCount: transactions.length,
    });
  } catch (err) {
    console.error("[getSummary]", err.message);
    return res.status(500).json({ message: "Failed to compute summary." });
  }
};
