const express = require("express");
const { protect } = require("../middlewares/authMiddleware.js");
const { adminOnly } = require("../middlewares/adminMiddleware.js");
const {
  getAdminDashboardData,
  deleteUser,
  toggleUserBan,
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  toggleAnnouncement,
  getInboxMessages,
  markMessageRead,
  deleteInboxMessage,
} = require("../controller/adminController.js");

const router = express.Router();

// Sve rute zahtevaju: validan token + role admin
router.get("/dashboard", protect, adminOnly, getAdminDashboardData);
router.delete("/user/:id", protect, adminOnly, deleteUser);
router.put("/ban/:id", protect, adminOnly, toggleUserBan);

router.get("/announcements", protect, adminOnly, getAnnouncements);
router.post("/announcements", protect, adminOnly, createAnnouncement);
router.delete("/announcements/:id", protect, adminOnly, deleteAnnouncement);
router.patch("/announcements/:id/toggle", protect, adminOnly, toggleAnnouncement);

router.get("/inbox", protect, adminOnly, getInboxMessages);
router.patch("/inbox/:id/read", protect, adminOnly, markMessageRead);
router.delete("/inbox/:id", protect, adminOnly, deleteInboxMessage);

module.exports = router;