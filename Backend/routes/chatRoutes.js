import express from "express";
import Message from "../models/Message.js";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";


const router = express.Router();

/**
 * ✅ GET CHAT CONTACTS BY ROLE
 * /api/chats/contacts/:role
 */
router.get("/contacts/:role", authMiddleware, async (req, res) => {
  try {
    const { role } = req.params;
    const currentUserId = req.user.id;

    // ✅ validate role
    const allowedRoles = [
      "customer",
      "storeManager",
      "deliveryAgent",
      "admin",
    ];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // ✅ exclude logged-in user
    const users = await User.find({
      role,
      _id: { $ne: currentUserId },
    }).select("_id name role");

    res.json(users);
  } catch (err) {
    console.error("Chat contacts error:", err);
    res.status(500).json({ error: "Failed to fetch contacts" });
  }
});

/**
 * ✅ GET MESSAGES BETWEEN TWO USERS
 */
router.get("/messages/:senderId/:receiverId", authMiddleware, async (req, res) => {
  try {
    const { senderId, receiverId } = req.params;

    const msgs = await Message.find({
      $or: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId },
      ],
    }).sort({ createdAt: 1 });

    res.json(msgs);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

/**
 * ✅ SEND MESSAGE (REST FALLBACK)
 */
router.post("/send", authMiddleware, async (req, res) => {
  try {
    const {
      senderId,
      senderRole,
      receiverId,
      receiverRole,
      text,
    } = req.body;

    const msg = await Message.create({
      senderId,
      senderRole,
      receiverId,
      receiverRole,
      text,
    });

    res.json(msg);
  } catch (err) {
    res.status(500).json({ error: "Failed to send message" });
  }
});

export default router;
