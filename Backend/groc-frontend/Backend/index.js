// index.js (BACKEND ROOT)

import dotenv from "dotenv";
dotenv.config();

import express from "express";
import http from "http";
import mongoose from "mongoose";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import cloudinary from "cloudinary";

import initSocket from "./socket.js";

// ✅ ROUTES
import chatRoutes from "./routes/chatRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import pantryRoutes from "./routes/pantryRoutes.js";
import mealPlannerRoutes from "./routes/mealPlannerRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import deliveryRoutes from "./routes/deliveryRoutes.js";
import storeManagerRoutes from "./routes/StoreManagerRoutes.js";


// ------------------------------------


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- App Init ---
const app = express();

// ✅ MIDDLEWARES FIRST
app.use(express.json());
// app.use(cors());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(morgan("dev"));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
// app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// --- MongoDB Connection ---
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ DB Error:", err));

// --- Cloudinary ---
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// --- API ROUTES ---
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/store-manager", storeManagerRoutes);
app.use("/api/admin", adminRoutes);


app.use("/api/chats", chatRoutes);
app.use("/api/pantry", pantryRoutes);
app.use("/api/meal-planner", mealPlannerRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/delivery", deliveryRoutes);


app.use("/api/cart", cartRoutes);

// app.use("/api/store-manager", storeManagerRoutes);

// ✅ STORE MANAGER (IMPORTANT)
// app.use("/api/store-manager", storeManagerRoutes);


// --- Test Route ---
app.get("/", (req, res) => {
  res.send("🚀 GroMart Backend + AI + Socket.io Ready");
});

// --- Create HTTP Server ---
const server = http.createServer(app);

// ✅ INIT SOCKET.IO AFTER SERVER CREATION
initSocket(server);

// --- Error Handlers ---
app.use((req, res) => {
  res.status(404).json({ message: "Route Not Found" });
});

app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err);
  res.status(500).json({ message: "Internal Server Error" });
});

// --- Start Server ---
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
