const express = require("express");
const {
  addIncome,
  getAllIncome,
  deleteIncome,
  updateIncome, // <--- Dodali smo ovo
  downloadIncomeExcel,
} = require("../controller/incomeController.js");

const { protect } = require("../middlewares/authMiddleware.js");

const router = express.Router();

router.post("/add", protect, addIncome);
router.put("/edit/:id", protect, updateIncome); // <--- Dodali smo ovu rutu za EDIT
router.get("/get", protect, getAllIncome);
router.get("/downloadexcel", protect, downloadIncomeExcel);
router.delete("/:id", protect, deleteIncome);

module.exports = router;
