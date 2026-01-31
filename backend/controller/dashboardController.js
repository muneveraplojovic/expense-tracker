const Income = require("../models/Income.js");
const Expense = require("../models/Expense.js");
const xlsx = require("xlsx");
const { isValidObjectId, Types } = require("mongoose");

// Dashboard Data
exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;
    const userObjectId = new Types.ObjectId(String(userId));

    // fetch total income and expense
    const totalIncome = await Income.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalExpense = await Expense.aggregate([
      { $match: { userId: userObjectId } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    // get income transaction in last 60 days
    const last60DaysIncomeTransactions = await Income.find({
      userId,
      date: { $gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
    }).sort({ date: -1 });

    // get total income for last 60 days
    const incomeLast60Days = last60DaysIncomeTransactions.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    );

    // Get expense transaction in last 30 days
    const last30DaysExpenseTransactions = await Expense.find({
      userId,
      date: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    }).sort({ date: -1 });

    // Get total expense for last 30 days
    const expenseLast30Days = last30DaysExpenseTransactions.reduce(
      (sum, transaction) => sum + transaction.amount,
      0
    );

    // Fetch last 5 transactions income + expense
    const lastTransactions = [
      ...(await Income.find({ userId }).sort({ date: -1 }).limit(5)).map(
        (txn) => ({
          ...txn.toObject(),
          type: "income",
        })
      ),
      ...(await Expense.find({ userId }).sort({ date: -1 }).limit(5)).map(
        (txn) => ({
          ...txn.toObject(),
          type: "expense",
        })
      ),
    ].sort((a, b) => b.date - a.date); // sort latest first

    // final response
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
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// NOVO: Download kombinovanog Financial Report-a (Income + Expense)
exports.downloadFinancialReport = async (req, res) => {
  const userId = req.user.id;

  try {
    // Preuzmi sve Income i Expense podatke
    const incomeData = await Income.find({ userId }).sort({ date: -1 });
    const expenseData = await Expense.find({ userId }).sort({ date: -1 });

    // Pripremi Income sheet podatke
    const incomeSheetData = incomeData.map((item) => ({
      Type: "Income",
      Source: item.source || "-",
      Category: "-",
      Amount: item.amount,
      Date: new Date(item.date).toLocaleDateString(),
    }));

    // Pripremi Expense sheet podatke
    const expenseSheetData = expenseData.map((item) => ({
      Type: "Expense",
      Source: "-",
      Category: item.category || "-",
      Amount: item.amount,
      Date: new Date(item.date).toLocaleDateString(),
    }));

    // Kombinovani podaci za "All Transactions" sheet
    const allTransactions = [...incomeSheetData, ...expenseSheetData].sort(
      (a, b) => new Date(b.Date) - new Date(a.Date)
    );

    // Kreiraj Workbook
    const wb = xlsx.utils.book_new();

    // Sheet 1: All Transactions
    const wsAll = xlsx.utils.json_to_sheet(allTransactions);
    xlsx.utils.book_append_sheet(wb, wsAll, "All Transactions");

    // Sheet 2: Income Only
    const wsIncome = xlsx.utils.json_to_sheet(
      incomeData.map((item) => ({
        Source: item.source,
        Amount: item.amount,
        Date: new Date(item.date).toLocaleDateString(),
      }))
    );
    xlsx.utils.book_append_sheet(wb, wsIncome, "Income");

    // Sheet 3: Expense Only
    const wsExpense = xlsx.utils.json_to_sheet(
      expenseData.map((item) => ({
        Category: item.category,
        Amount: item.amount,
        Date: new Date(item.date).toLocaleDateString(),
      }))
    );
    xlsx.utils.book_append_sheet(wb, wsExpense, "Expense");

    // Sheet 4: Summary
    const totalIncome = incomeData.reduce((sum, item) => sum + item.amount, 0);
    const totalExpense = expenseData.reduce(
      (sum, item) => sum + item.amount,
      0
    );
    const balance = totalIncome - totalExpense;

    const summaryData = [
      { Metric: "Total Income", Value: totalIncome },
      { Metric: "Total Expense", Value: totalExpense },
      { Metric: "Net Balance", Value: balance },
      {
        Metric: "Total Transactions",
        Value: incomeData.length + expenseData.length,
      },
    ];

    const wsSummary = xlsx.utils.json_to_sheet(summaryData);
    xlsx.utils.book_append_sheet(wb, wsSummary, "Summary");

    // Generiši fajl i pošalji ga
    const fileName = `financial_report_${Date.now()}.xlsx`;
    xlsx.writeFile(wb, fileName);

    res.download(fileName, (err) => {
      if (err) {
        console.error("Download error:", err);
      }
      // Obriši fajl nakon download-a
      const fs = require("fs");
      fs.unlinkSync(fileName);
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
