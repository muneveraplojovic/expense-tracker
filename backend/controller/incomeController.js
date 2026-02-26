const Income = require("../models/Income.js");
const xlsx = require("xlsx");

// Add Income Source
exports.addIncome = async (req, res) => {
  const userId = req.user.id;

  try {
    const { icon, source, amount, date } = req.body;

    if (!source || !amount || !date) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newIncome = new Income({
      userId,
      icon,
      source,
      amount,
      date: new Date(date),
    });

    await newIncome.save();
    res.status(200).json(newIncome);
  } catch (error) {
    res.status(500).json({ message: "server error" });
  }
};

// Get All Income Source
exports.getAllIncome = async (req, res) => {
  try {
    // Ako je korisnik povezan sa partnerom, vrati prihode OBOJE
    const linkedUserId = req.user.linkedUserId;
    const userIds = linkedUserId ? [req.user.id, linkedUserId] : [req.user.id];

    const income = await Income.find({ userId: { $in: userIds } }).sort({
      date: -1,
    });
    res.json(income);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Delete Income Source
exports.deleteIncome = async (req, res) => {
  try {
    await Income.findByIdAndDelete(req.params.id);
    res.json({ message: "income deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "server error", error: err.message });
  }
};

// Update Income Source
exports.updateIncome = async (req, res) => {
  try {
    const { id } = req.params;
    const { source, amount, date, icon } = req.body;

    const updatedIncome = await Income.findByIdAndUpdate(
      id,
      { source, amount, date: new Date(date), icon },
      { new: true },
    );

    if (!updatedIncome) {
      return res.status(404).json({ message: "Income not found" });
    }

    res.status(200).json(updatedIncome);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
};

// Download Income Excel
exports.downloadIncomeExcel = async (req, res) => {
  try {
    const linkedUserId = req.user.linkedUserId;
    const userIds = linkedUserId ? [req.user.id, linkedUserId] : [req.user.id];

    const income = await Income.find({ userId: { $in: userIds } }).sort({
      date: -1,
    });

    const data = income.map((item) => ({
      Source: item.source,
      Amount: item.amount,
      Date: item.date,
    }));

    const wb = xlsx.utils.book_new();
    const ws = xlsx.utils.json_to_sheet(data);
    xlsx.utils.book_append_sheet(wb, ws, "Income");
    xlsx.writeFile(wb, "income_details.xlsx");
    res.download("income_details.xlsx");
  } catch (err) {
    res.status(500).json({ message: "server error", error: err.message });
  }
};
