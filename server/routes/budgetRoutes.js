const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getBudgets,
  upsertBudget,
  deleteBudget,
} = require("../controllers/budgetController");

router.get("/", authMiddleware, getBudgets);
router.put("/", authMiddleware, upsertBudget);
router.delete("/:id", authMiddleware, deleteBudget);

module.exports = router;
