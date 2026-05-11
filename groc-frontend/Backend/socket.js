import { Server } from "socket.io";
import Message from "./models/Message.js";

export default function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("✅ Socket connected:", socket.id);

    // ✅ Join user room
    socket.on("join-room", ({ userId }) => {
      if (!userId) return;
      socket.join(userId);
      console.log(`✅ Socket ${socket.id} joined room ${userId}`);
    });

    // ✅ Send message
    socket.on("send-message", async ({ sender, receiver, text }) => {
      try {
        if (!sender?.userId || !receiver?.userId || !text) return;

        // ✅ Save message
        const msg = await Message.create({
          senderId: sender.userId,
          senderRole: sender.role,
          receiverId: receiver.userId,
          receiverRole: receiver.role,
          text,
          createdAt: new Date(),
        });

        const payload = {
          _id: msg._id,
          senderId: msg.senderId,
          senderRole: msg.senderRole,
          receiverId: msg.receiverId,
          receiverRole: msg.receiverRole,
          text: msg.text,
          createdAt: msg.createdAt,
        };

        // ✅ Emit ONLY to receiver
        io.to(receiver.userId).emit("receive-message", payload);
      } catch (err) {
        console.error("❌ send-message error:", err);
      }
    });

    socket.on("disconnect", () => {
      console.log("🔴 Socket disconnected:", socket.id);
    });
  });

  return io;
}
