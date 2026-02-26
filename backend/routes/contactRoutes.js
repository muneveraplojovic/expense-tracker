const express = require("express");
const ContactMessage = require("../models/ContactMessage.js");

const router = express.Router();

// POST /api/v1/contact
// Ova ruta je PUBLIC - ne treba autentifikacija
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const contactMsg = await ContactMessage.create({ name, email, message });
    res.status(201).json({ message: "Message sent successfully", id: contactMsg._id });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;