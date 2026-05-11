import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import Order from "../models/Order.js";
import User from "../models/User.js";
import Store from "../models/Store.js";

import {
  getAdminSummary,
  getAdminSalesStats,
  getAdminTopProducts,
  getAdminRecentOrders,
  getAllUsers,
  toggleUserStatus,
  getAllStores,
  approveStore,
  getAdminStoreWiseSales,
  assignDeliveryAgentToStore, // ✅ REQUIRED
} from "../controllers/adminController.js";

const router = express.Router();

/* =====================================================
   🔒 ADMIN ONLY (APPLIED ONCE)
===================================================== */
router.use(authMiddleware, roleMiddleware("admin"));

/* ================= DASHBOARD ================= */
router.get("/summary", getAdminSummary);
router.get("/sales-stats", getAdminSalesStats);
router.get("/top-products", getAdminTopProducts);
router.get("/recent-orders", getAdminRecentOrders);

/* 🏪 STORE-WISE SALES */
router.get("/store-wise-sales", getAdminStoreWiseSales);
router.put("/assign-delivery-agent",assignDeliveryAgentToStore);


/* ================= USERS ================= */
router.get("/users", getAllUsers);
router.patch("/users/:id", toggleUserStatus);

/* ================= STORES ================= */
router.get("/stores", getAllStores);
router.patch("/stores/:id", approveStore);

/* =====================================================
   🏪 ASSIGN STORE TO STORE MANAGER
===================================================== */
router.put("/assign-store", async (req, res) => {
  try {
    const { userId, storeId } = req.body;

    if (!userId || !storeId) {
      return res.status(400).json({
        message: "userId and storeId are required",
      });
    }

    const user = await User.findById(userId);
    if (!user || user.role !== "storeManager") {
      return res.status(400).json({
        message: "Invalid store manager",
      });
    }

    const store = await Store.findById(storeId);
    if (!store) {
      return res.status(404).json({
        message: "Store not found",
      });
    }

    user.storeId = storeId;
    await user.save();

    res.json({
      message: "✅ Store assigned to manager successfully",
      manager: {
        _id: user._id,
        name: user.name,
        storeId: user.storeId,
      },
    });
  } catch (error) {
    console.error("❌ Assign store error:", error);
    res.status(500).json({
      message: "Failed to assign store",
    });
  }
});

/* =====================================================
   🚚 ASSIGN DELIVERY AGENT TO STORE (IMPORTANT)
===================================================== */
/*
  PUT /api/admin/assign-delivery-agent
  body: { storeId, deliveryAgentId }
*/
router.put("/assign-delivery-agent", assignDeliveryAgentToStore);


/* =====================================================
   🚚 ASSIGN DELIVERY AGENT TO ORDER (OPTIONAL)
===================================================== */
router.put("/orders/:id/assign", async (req, res) => {
  try {
    const { deliveryAgentId } = req.body;

    if (!deliveryAgentId) {
      return res
        .status(400)
        .json({ message: "deliveryAgentId required" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.deliveryAgent = deliveryAgentId;
    order.deliveryStatus = "out_for_delivery";
    await order.save();

    res.json({ message: "✅ Delivery agent assigned", order });
  } catch (error) {
    console.error("❌ Assign delivery agent error:", error);
    res.status(500).json({
      message: "Failed to assign delivery agent",
    });
  }
});

/* ================= TEST ================= */
router.get("/test", (req, res) => {
  res.json({ message: "✅ Admin route working" });
});

export default router;
