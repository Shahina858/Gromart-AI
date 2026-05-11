import Order from "../models/Order.js";

/* =========================
   DELIVERY DASHBOARD SUMMARY
========================= */
export const getDeliveryDashboard = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "deliveryAgent") {
      return res.status(403).json({ message: "Access denied" });
    }

    const agentId = req.user._id;

    const orders = await Order.find({
      deliveryAgent: agentId,
    });

    const summary = {
      assigned: orders.filter(o => o.deliveryStatus === "placed").length,
      packed: orders.filter(o => o.deliveryStatus === "packed").length,
      outForDelivery: orders.filter(
        o => o.deliveryStatus === "out_for_delivery"
      ).length,
      completed: orders.filter(o => o.deliveryStatus === "delivered").length,
    };

    res.json(summary);
  } catch (err) {
    console.error("❌ Delivery dashboard error:", err);
    res.status(500).json({ message: "Dashboard load failed" });
  }
};

/* =========================
   LIST ASSIGNED DELIVERIES
========================= */
export const getDeliveryList = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "deliveryAgent") {
      return res.status(403).json({ message: "Access denied" });
    }

    const agentId = req.user._id;

    const orders = await Order.find({
      deliveryAgent: agentId,
    })
      .sort({ createdAt: -1 })
      .populate("user", "name phone")
      .populate("storeId", "name");

    res.json(
      orders.map(o => ({
        _id: o._id,
        deliveryStatus: o.deliveryStatus,
        store: o.storeId?.name || "N/A",
        user: {
          name: o.user?.name || "N/A",
          phone: o.user?.phone || "N/A",
        },
        shippingAddress: o.shippingAddress || {},
        createdAt: o.createdAt,
      }))
    );
  } catch (err) {
    console.error("❌ Delivery list error:", err);
    res.status(500).json({ message: "Failed to load deliveries" });
  }
};

/* =========================
   UPDATE DELIVERY STATUS
========================= */
export const updateDeliveryStatus = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "deliveryAgent") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { status } = req.body;
    const agentId = req.user._id;

    const allowedStatus = [
      "placed",
      "packed",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      deliveryAgent: agentId,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found or access denied",
      });
    }

    order.deliveryStatus = status;
    await order.save();

    res.json({
      message: "Status updated successfully",
      deliveryStatus: order.deliveryStatus,
    });
  } catch (err) {
    console.error("❌ Update status error:", err);
    res.status(500).json({ message: "Update failed" });
  }
};
