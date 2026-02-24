const User = require("../models/User.js");
const Income = require("../models/Income.js");
const Expense = require("../models/Expense.js");

// GET /api/v1/admin/dashboard
exports.getAdminDashboardData = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    // Ukupni prihodi i rashodi celog sistema
    const incomeAgg = await Income.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const expenseAgg = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalSystemIncome = incomeAgg[0]?.total || 0;
    const totalSystemExpense = expenseAgg[0]?.total || 0;

    // Prihodi i rashodi zadnjih 30 dana (za grafikon)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentIncome = await Income.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          income: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const recentExpense = await Expense.aggregate([
      { $match: { date: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          expense: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Spoji income i expense po datumu za grafikon
    const dateMap = {};
    recentIncome.forEach(({ _id, income }) => {
      dateMap[_id] = { date: _id, income, expense: 0 };
    });
    recentExpense.forEach(({ _id, expense }) => {
      if (dateMap[_id]) {
        dateMap[_id].expense = expense;
      } else {
        dateMap[_id] = { date: _id, income: 0, expense };
      }
    });
    const chartData = Object.values(dateMap).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    // Lista svih korisnika
    const users = await User.find({}, "fullName email profileImageUrl role createdAt").sort({
      createdAt: -1,
    });

    res.status(200).json({
      totalUsers,
      totalSystemIncome,
      totalSystemExpense,
      chartData,
      users,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// DELETE /api/v1/admin/user/:id
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Obrisi sve podatke korisnika
    await Income.deleteMany({ userId: id });
    await Expense.deleteMany({ userId: id });
    await User.findByIdAndDelete(id);

    res.status(200).json({ message: "User and all their data deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};