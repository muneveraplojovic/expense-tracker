const User = require("../models/User.js");

// POST /api/v1/partner/send-invitation
exports.sendInvitation = async (req, res) => {
  try {
    const { partnerEmail } = req.body;
    const senderId = req.user._id;

    if (!partnerEmail) {
      return res.status(400).json({ message: "Email partnera je obavezan." });
    }

    // Ne možeš pozvati sam sebe
    if (partnerEmail === req.user.email) {
      return res.status(400).json({ message: "Ne možeš pozvati sam/a sebe." });
    }

    // Provjeri da li si već linked ili pending
    if (req.user.invitationStatus !== "none") {
      return res.status(400).json({
        message:
          "Već imaš aktivnu vezu ili pozivnicu. Prekini je prije nego pošalješ novu.",
      });
    }

    // Nađi partnera po emailu
    const partner = await User.findOne({ email: partnerEmail });
    if (!partner) {
      return res
        .status(404)
        .json({ message: "Korisnik sa tim emailom ne postoji." });
    }

    // Provjeri da partner nema aktivnu vezu
    if (partner.invitationStatus !== "none") {
      return res.status(400).json({
        message: "Taj korisnik već ima aktivnu vezu ili čeka na pozivnicu.",
      });
    }

    // Ažuriraj oba korisnika
    await User.findByIdAndUpdate(senderId, {
      linkedUserId: partner._id,
      invitationStatus: "pending",
      invitationRole: "sender",
    });

    await User.findByIdAndUpdate(partner._id, {
      linkedUserId: senderId,
      invitationStatus: "pending",
      invitationRole: "receiver",
    });

    res.status(200).json({ message: "Pozivnica uspješno poslana!" });
  } catch (err) {
    res.status(500).json({ message: "Greška na serveru.", error: err.message });
  }
};

// POST /api/v1/partner/accept-invitation
exports.acceptInvitation = async (req, res) => {
  try {
    const userId = req.user._id;

    if (
      req.user.invitationStatus !== "pending" ||
      req.user.invitationRole !== "receiver"
    ) {
      return res
        .status(400)
        .json({ message: "Nemaš pozivnicu za prihvatanje." });
    }

    // Obojici setuj status na "linked"
    await User.findByIdAndUpdate(userId, { invitationStatus: "linked" });
    await User.findByIdAndUpdate(req.user.linkedUserId, {
      invitationStatus: "linked",
    });

    res.status(200).json({ message: "Nalozi su uspješno povezani! 🎉" });
  } catch (err) {
    res.status(500).json({ message: "Greška na serveru.", error: err.message });
  }
};

// POST /api/v1/partner/reject-invitation  (i za unlink i za otkazivanje)
exports.unlinkAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    const partnerId = req.user.linkedUserId;

    // Resetuj oba korisnika na "none"
    const resetData = {
      linkedUserId: null,
      invitationStatus: "none",
      invitationRole: "none",
    };

    await User.findByIdAndUpdate(userId, resetData);
    if (partnerId) {
      await User.findByIdAndUpdate(partnerId, resetData);
    }

    res.status(200).json({ message: "Veza je prekinuta." });
  } catch (err) {
    res.status(500).json({ message: "Greška na serveru.", error: err.message });
  }
};

// GET /api/v1/partner/status  - vraća info o partneru
exports.getPartnerStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate(
      "linkedUserId",
      "fullName email profileImageUrl",
    );

    res.status(200).json({
      invitationStatus: user.invitationStatus,
      invitationRole: user.invitationRole,
      linkedUser: user.linkedUserId || null,
    });
  } catch (err) {
    res.status(500).json({ message: "Greška na serveru.", error: err.message });
  }
};
