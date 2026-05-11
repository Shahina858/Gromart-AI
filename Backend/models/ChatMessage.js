import mongoose from "mongoose";

const ChatMessageSchema = new mongoose.Schema({
  senderId: String,
  senderRole: String,
  receiverId: String,
  receiverRole: String,
  text: String,
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("ChatMessage", ChatMessageSchema);
