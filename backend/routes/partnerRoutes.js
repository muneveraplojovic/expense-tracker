const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware.js");
const {
  sendInvitation,
  acceptInvitation,
  unlinkAccount,
  getPartnerStatus,
} = require("../controller/partnerController.js");

router.get("/status", protect, getPartnerStatus);
router.post("/send-invitation", protect, sendInvitation);
router.post("/accept-invitation", protect, acceptInvitation);
router.post("/unlink", protect, unlinkAccount);

module.exports = router;