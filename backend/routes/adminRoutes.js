const express = require("express");
const { protect } = require("../middlewares/authMiddleware.js");
const { adminOnly } = require("../middlewares/adminMiddleware.js");
const {
  getAdminDashboardData,
  deleteUser,
} = require("../controller/adminController.js");

const router = express.Router();

// Sve admin rute zahtevaju: 1) validan token (protect), 2) role === "admin" (adminOnly)
router.get("/dashboard", protect, adminOnly, getAdminDashboardData);
router.delete("/user/:id", protect, adminOnly, deleteUser);

module.exports = router;