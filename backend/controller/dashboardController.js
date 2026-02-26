const Income = require("../models/Income.js");
const Expense = require("../models/Expense.js");
const xlsx = require("xlsx");
const { isValidObjectId, Types } = require("mongoose");
const Announcement = require("../models/Announcement.js");

// Dashboard Data
exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;

    // Ako je korisnik povezan sa partnerom, uključi i partnera
    const linkedUserId = req.user.linkedUserId;
    const userIds = linkedUserId
      ? [new Types.ObjectId(String(userId)), new Types.ObjectId(String(linkedUserId))]
      : [new Types.ObjectId(String(userId))];

    // Za .find() pozive koristimo string verzije
    const userIdsRaw = linkedUserId ? [userId, linkedUserId] : [userId];

    // fetch total income and expense (aggregate sa $in)
    const totalIncome = await Income.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalExpense = await Expense.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    // get income transactions in last 60 days
    const last60DaysIncomeTransactions = await Income.find({
      userId: { $in: userIdsRaw },
      date: { $gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
    }).sort({ date: -1 });

    const incomeLast60Days = last60DaysIncomeTransactions.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    );

    // Get expense transactions in last 30 days
    const last30DaysExpenseTransactions = await Expense.find({
      userId: { $in: userIdsRaw },
      date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    }).sort({ date: -1 });

    const expenseLast30Days = last30DaysExpenseTransactions.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    );

    // Fetch last 5 transactions income + expense (zajednički)
    const lastTransactions = [
      ...(await Income.find({ userId: { $in: userIdsRaw } }).sort({ date: -1 }).limit(5)).map(
        (txn) => ({ ...txn.toObject(), type: "income" })
      ),
      ...(await Expense.find({ userId: { $in: userIdsRaw } }).sort({ date: -1 }).limit(5)).map(
        (txn) => ({ ...txn.toObject(), type: "expense" })
      ),
    ].sort((a, b) => b.date - a.date);

    // Aktivno obavještenje za baner
    const activeAnn = await Announcement.findOne({ isActive: true }).sort({ createdAt: -1 });

    res.json({
      totalBalance:
        (totalIncome[0]?.total || 0) - (totalExpense[0]?.total || 0),
      totalIncome: totalIncome[0]?.total || 0,
      totalExpenses: totalExpense[0]?.total || 0,
      last30DaysExpenses: {
        total: expenseLast30Days,
        transaction: last30DaysExpenseTransactions,
      },
      last60DaysIncome: {
        total: incomeLast60Days,
        transaction: last60DaysIncomeTransactions,
      },
      recentTransactions: lastTransactions,
      activeAnnouncement: activeAnn || null,
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Download kombinovanog Financial Report-a (Income + Expense)
exports.downloadFinancialReport = async (req, res) => {
  const userId = req.user.id;
  const linkedUserId = req.user.linkedUserId;
  const userIds = linkedUserId ? [userId, linkedUserId] : [userId];

  try {
    const incomeData = await Income.find({ userId: { $in: userIds } }).sort({ date: -1 });
    const expenseData = await Expense.find({ userId: { $in: userIds } }).sort({ date: -1 });

    const incomeSheetData = incomeData.map((item) => ({
      Type: "Income",
      Source: item.source || "-",
      Category: "-",
      Amount: item.amount,
      Date: new Date(item.date).toLocaleDateString(),
    }));

    const expenseSheetData = expenseData.map((item) => ({
      Type: "Expense",
      Source: "-",
      Category: item.category || "-",
      Amount: item.amount,
      Date: new Date(item.date).toLocaleDateString(),
    }));

    const allTransactions = [...incomeSheetData, ...expenseSheetData].sort(
      (a, b) => new Date(b.Date) - new Date(a.Date)
    );

    const wb = xlsx.utils.book_new();

    const wsAll = xlsx.utils.json_to_sheet(allTransactions);
    xlsx.utils.book_append_sheet(wb, wsAll, "All Transactions");

    const wsIncome = xlsx.utils.json_to_sheet(
      incomeData.map((item) => ({
        Source: item.source,
        Amount: item.amount,
        Date: new Date(item.date).toLocaleDateString(),
      }))
    );
    xlsx.utils.book_append_sheet(wb, wsIncome, "Income");

    const wsExpense = xlsx.utils.json_to_sheet(
      expenseData.map((item) => ({
        Category: item.category,
        Amount: item.amount,
        Date: new Date(item.date).toLocaleDateString(),
      }))
    );
    xlsx.utils.book_append_sheet(wb, wsExpense, "Expense");

    const totalIncome = incomeData.reduce((sum, item) => sum + item.amount, 0);
    const totalExpense = expenseData.reduce((sum, item) => sum + item.amount, 0);
    const balance = totalIncome - totalExpense;

    const summaryData = [
      { Metric: "Total Income", Value: totalIncome },
      { Metric: "Total Expense", Value: totalExpense },
      { Metric: "Net Balance", Value: balance },
      { Metric: "Total Transactions", Value: incomeData.length + expenseData.length },
    ];

    const wsSummary = xlsx.utils.json_to_sheet(summaryData);
    xlsx.utils.book_append_sheet(wb, wsSummary, "Summary");

    const fileName = `financial_report_${Date.now()}.xlsx`;
    xlsx.writeFile(wb, fileName);

    res.download(fileName, (err) => {
      if (err) console.error("Download error:", err);
      const fs = require("fs");
      fs.unlinkSync(fileName);
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};