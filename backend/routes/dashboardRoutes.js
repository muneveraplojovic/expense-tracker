const express = require("express");
const { protect } = require("../middlewares/authMiddleware.js");
const {
  getDashboardData,
  downloadFinancialReport,
} = require("../controller/dashboardController.js");

const router = express.Router();

router.get("/", protect, getDashboardData);
router.get("/download", protect, downloadFinancialReport);

module.exports = router;
