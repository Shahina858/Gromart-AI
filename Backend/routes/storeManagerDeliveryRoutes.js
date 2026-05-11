const express = require("express");
const router = express.Router();
const Delivery = require("../models/Delivery");
const Order = require("../models/Order");
const User = require("../models/User");

// Get delivery info
router.get("/", async (req, res) => {
  try {
    const deliveries = await Delivery.find()
      .populate("deliveryBoy")
      .populate("order");

    const data = deliveries.map((d) => ({
      deliveryBoy: d.deliveryBoy?.name,
      orderId: d.order?._id,
      customer: d.order?.user?.name,
      status: d.status,
      deliveredAt: d.deliveredAt,
    }));

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching deliveries" });
  }
});

module.exports = router;
