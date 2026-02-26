const User = require("../models/User.js");
const Income = require("../models/Income.js");
const Expense = require("../models/Expense.js");
const Announcement = require("../models/Announcement.js");
const ContactMessage = require("../models/ContactMessage.js");
const mongoose = require("mongoose");
// ─────────────────────────────────────────────
// GET /api/v1/admin/dashboard
// ─────────────────────────────────────────────
exports.getAdminDashboardData = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();

    const incomeAgg = await Income.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const expenseAgg = await Expense.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const totalSystemIncome = incomeAgg[0]?.total || 0;
    const totalSystemExpense = expenseAgg[0]?.total || 0;

    // Chart data - zadnjih 30 dana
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

    const dateMap = {};
    recentIncome.forEach(({ _id, income }) => {
      dateMap[_id] = { date: _id, income, expense: 0 };
    });
    recentExpense.forEach(({ _id, expense }) => {
      if (dateMap[_id]) dateMap[_id].expense = expense;
      else dateMap[_id] = { date: _id, income: 0, expense };
    });
    const chartData = Object.values(dateMap).sort((a, b) =>
      a.date.localeCompare(b.date),
    );

    // Lista svih korisnika (sa isBanned)
    const users = await User.find(
      {},
      "fullName email profileImageUrl role isBanned createdAt",
    ).sort({ createdAt: -1 });

    // Top 10 poslednjih transakcija iz celog sistema
    const lastIncomes = await Income.find({})
      .populate("userId", "fullName profileImageUrl")
      .sort({ date: -1 })
      .limit(5)
      .lean();
    const lastExpenses = await Expense.find({})
      .populate("userId", "fullName profileImageUrl")
      .sort({ date: -1 })
      .limit(5)
      .lean();

    const recentActivity = [
      ...lastIncomes.map((t) => ({
        _id: t._id,
        type: "income",
        title: t.source,
        amount: t.amount,
        date: t.date,
        emoji: t.icon, // icon je emoji string, cuvamo ga kao "emoji"
        userId: t.userId, // populated objekat sa fullName
      })),
      ...lastExpenses.map((t) => ({
        _id: t._id,
        type: "expense",
        title: t.category,
        amount: t.amount,
        date: t.date,
        emoji: t.icon,
        userId: t.userId,
      })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    // Top Spenders - korisnici sa najvecim rashodima
    const topSpenders = await Expense.aggregate([
      { $group: { _id: "$userId", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          total: 1,
          "user.fullName": 1,
          "user.email": 1,
          "user.profileImageUrl": 1,
        },
      },
    ]);

    // Top Earners - korisnici sa najvecim prihodima
    const topEarners = await Income.aggregate([
      { $group: { _id: "$userId", total: { $sum: "$amount" } } },
      { $sort: { total: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          total: 1,
          "user.fullName": 1,
          "user.email": 1,
          "user.profileImageUrl": 1,
        },
      },
    ]);

    // Aktivno obaveštenje za baner na Home-u
    const activeAnnouncements = await Announcement.find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(1);

    res.status(200).json({
      totalUsers,
      totalSystemIncome,
      totalSystemExpense,
      chartData,
      users,
      recentActivity,
      topSpenders,
      topEarners,
      activeAnnouncement: activeAnnouncements[0] || null,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /api/v1/admin/user/:id
// ─────────────────────────────────────────────
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await Income.deleteMany({ userId: id });
    await Expense.deleteMany({ userId: id });
    await User.findByIdAndDelete(id);

    res
      .status(200)
      .json({ message: "User and all their data deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ─────────────────────────────────────────────
// PUT /api/v1/admin/ban/:id  — toggle ban
// ─────────────────────────────────────────────
exports.toggleUserBan = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isBanned = !user.isBanned;
    await user.save();

    res.status(200).json({
      message: `User ${user.isBanned ? "banned" : "unbanned"} successfully`,
      isBanned: user.isBanned,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/v1/admin/announcements
// ─────────────────────────────────────────────
exports.getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.status(200).json(announcements);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ─────────────────────────────────────────────
// POST /api/v1/admin/announcements
// ─────────────────────────────────────────────
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;
    if (!title || !message)
      return res
        .status(400)
        .json({ message: "Title and message are required" });

    const announcement = await Announcement.create({
      title,
      message,
      createdBy: req.user._id,
    });
    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ─────────────────────────────────────────────
// DELETE /api/v1/admin/announcements/:id
// ─────────────────────────────────────────────
exports.deleteAnnouncement = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Announcement deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ─────────────────────────────────────────────
// PATCH /api/v1/admin/announcements/:id/toggle
// ─────────────────────────────────────────────
exports.toggleAnnouncement = async (req, res) => {
  // Provera ide OVDE, pre svega ostalog!
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Invalid ID format" });
  }

  try {
    const ann = await Announcement.findById(req.params.id);
    if (!ann) return res.status(404).json({ message: "Not found" });

    ann.isActive = !ann.isActive;
    await ann.save();
    res.status(200).json(ann);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
// ─────────────────────────────────────────────
// GET /api/v1/admin/inbox
// ─────────────────────────────────────────────
exports.getInboxMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
// ─────────────────────────────────────────────
// PATCH /api/v1/admin/inbox/:id/read
// ─────────────────────────────────────────────
exports.markMessageRead = async (req, res) => {
  // Provera ide OVDE!
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: "Invalid ID format" });
  }

  try {
    const msg = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true },
    );
    res.status(200).json(msg);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
// ─────────────────────────────────────────────
// DELETE /api/v1/admin/inbox/:id
// ─────────────────────────────────────────────
exports.deleteInboxMessage = async (req, res) => {
  try {
    await ContactMessage.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Message deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
