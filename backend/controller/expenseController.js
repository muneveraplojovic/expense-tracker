const Expense = require("../models/Expense.js");
const xlsx = require("xlsx");

// Add Expense
exports.addExpense = async (req, res) => {
  const userId = req.user.id;
  try {
    const { icon, category, amount, date } = req.body;
    if (!category || !amount || !date) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const newExpense = new Expense({
      userId,
      icon,
      category,
      amount,
      date: new Date(date),
    });
    await newExpense.save();
    res.status(200).json(newExpense);
  } catch (error) {
    res.status(500).json({ message: "server error" });
  }
};

// Get All Expenses
exports.getAllExpense = async (req, res) => {
  try {
    // Ako je korisnik povezan sa partnerom, vrati troškove OBOJE
    const linkedUserId = req.user.linkedUserId;
    const userIds = linkedUserId ? [req.user.id, linkedUserId] : [req.user.id];

    const expense = await Expense.find({ userId: { $in: userIds } }).sort({
      date: -1,
    });
    res.json(expense);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Update Expense
exports.updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, amount, date, icon } = req.body;
    const updatedExpense = await Expense.findByIdAndUpdate(
      id,
      { category, amount, date: new Date(date), icon },
      { new: true },
    );
    if (!updatedExpense)
      return res.status(404).json({ message: "Expense not found" });
    res.status(200).json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// Delete Expense
exports.deleteExpense = async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: "Expense deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "server error", error: err.message });
  }
};

// Download Excel
exports.downloadExpenseExcel = async (req, res) => {
  try {
    const linkedUserId = req.user.linkedUserId;
    const userIds = linkedUserId ? [req.user.id, linkedUserId] : [req.user.id];

    const expense = await Expense.find({ userId: { $in: userIds } }).sort({
      date: -1,
    });
    const data = expense.map((item) => ({
      Category: item.category,
      Amount: item.amount,
      Date: item.date,
    }));
    const wb = xlsx.utils.book_new();
    const ws = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(wb, ws, "Expense");
    xlsx.writeFile(wb, "expense_details.xlsx");
    res.download("expense_details.xlsx");
  } catch (err) {
    res.status(500).json({ message: "server error", error: err.message });
  }
};
