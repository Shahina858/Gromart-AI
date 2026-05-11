import mongoose from "mongoose";
import User from "../models/User.js";
import dotenv from "dotenv";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

// 🔹 Dora Delivery → Dora Store
await User.updateOne(
  { email: "doradelivery@gmail.com" },
  { $set: { storeId: "694a5dca94bc7b133aa8eb70" } }
);

// 🔹 Bujji Delivery → Bujji Store
await User.updateOne(
  { email: "bujjidelivery@gmail.com" },
  { $set: { storeId: "694a5dca94bc7b133aa8eb4e" } }
);

console.log("✅ Delivery agents assigned");
process.exit();
