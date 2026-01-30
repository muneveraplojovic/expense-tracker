const express = require("express");
const {
  addExpense,
  getAllExpense,
  deleteExpense,
  updateExpense, // Dodato
  downloadExpenseExcel,
} = require("../controller/expenseController.js");

const { protect } = require("../middlewares/authMiddleware.js");
const router = express.Router();

router.post("/add", protect, addExpense);
router.get("/get", protect, getAllExpense);
router.put("/edit/:id", protect, updateExpense); // Dodata ruta za edit
router.get("/downloadexcel", protect, downloadExpenseExcel);
router.delete("/:id", protect, deleteExpense);

module.exports = router;
