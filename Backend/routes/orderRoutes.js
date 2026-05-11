import express from "express";
import {
  createOrder,
  getMyOrders,
  cancelOrder,       // ✅ IMPORTED
} from "../controllers/orderController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import Order from "../models/Order.js";

const router = express.Router();

/* ============================
  USER: CREATE ORDER
  POST /api/orders
============================ */
router.post("/", authMiddleware, createOrder);

/* ============================
  USER: MY ORDERS
  GET /api/orders/my
============================ */
router.get("/my", authMiddleware, getMyOrders);

/* ============================
  USER: CANCEL ORDER
  PUT /api/orders/:id/cancel
============================ */
router.put("/:id/cancel", authMiddleware, cancelOrder);

/* ============================
  DELIVERY AGENT: ASSIGNED ORDERS
  GET /api/orders/delivery/my
============================ */
router.get("/delivery/my", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "deliveryAgent") {
      return res.status(403).json({ message: "Access denied" });
    }

    const orders = await Order.find({
      deliveryAgent: req.user._id,
      deliveryStatus: { $ne: "delivered" }, // ✅ FIXED
    })
      .populate("orderItems.product")
      .populate("user", "name phone");

    res.json(orders);
  } catch (err) {
    console.error("❌ Delivery orders error:", err);
    res.status(500).json({ message: "Failed to load delivery orders" });
  }
});

export default router;
