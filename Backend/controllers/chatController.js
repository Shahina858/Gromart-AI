const ChatMessage = require("../models/ChatMessage");
const User = require("../models/User");
const { io } = require("../index"); // ✅ Make sure io is exported in server.js

// ✅ Get all users except the current one
exports.getChatUsers = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ message: "Missing userId" });

    const users = await User.find({ _id: { $ne: userId } }).select("name email role");
    res.json(users);
  } catch (error) {
    console.error("❌ Error fetching chat users:", error);
    res.status(500).json({ message: "Failed to fetch chat users" });
  }
};

// ✅ Get all messages between two users
exports.getMessages = async (req, res) => {
  try {
    const { senderId, receiverId } = req.params;

    if (!senderId || !receiverId) {
      return res.status(400).json({ message: "Missing senderId or receiverId" });
    }

    const messages = await ChatMessage.find({
      $or: [
        { sender: senderId, receiver: receiverId },
        { sender: receiverId, receiver: senderId },
      ],
    })
      .populate("sender receiver", "name role")
      .sort({ createdAt: 1 }); // oldest to newest

    res.json(messages);
  } catch (error) {
    console.error("❌ Error fetching messages:", error);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
};

// ✅ Send new message + emit to Socket.io
exports.sendMessage = async (req, res) => {
  try {
    const { sender, receiver, message } = req.body;

    if (!sender || !receiver || !message) {
      return res.status(400).json({ message: "Missing sender, receiver, or message" });
    }

    // Save message to DB
    const newMessage = await ChatMessage.create({
      sender,
      receiver,
      message,
    });

    // Emit message to both sender & receiver via Socket.io
    io.to(sender.toString()).emit("chat-message", newMessage);
    io.to(receiver.toString()).emit("chat-message", newMessage);

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("❌ Error sending message:", error);
    res.status(500).json({ message: "Failed to send message" });
  }
};
