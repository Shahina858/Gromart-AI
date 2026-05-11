const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const User = require("../models/User");

// 🧩 Get customer purchase history and stats
router.get("/", async (req, res) => {
  try {
    // Fetch all customers and orders
    const customers = await User.find({ role: "customer" });
    const orders = await Order.find().populate("user items.product");

    const data = customers.map((customer) => {
      // Filter this customer's orders
      const customerOrders = orders.filter(
        (o) => o.user && o.user._id.toString() === customer._id.toString()
      );

      // Calculate total amount spent
      const totalSpent = customerOrders.reduce((sum, order) => sum + order.totalPrice, 0);

      // Gather product list
      const productsBought = customerOrders.flatMap((order) =>
        order.items.map((item) => ({
          name: item.product?.name,
          quantity: item.quantity,
        }))
      );

      return {
        name: customer.name,
        email: customer.email,
        address: customer.address,
        totalOrders: customerOrders.length,
        totalSpent,
        productsBought,
      };
    });

    res.json(data);
  } catch (error) {
    console.error("❌ Error fetching customer report:", error);
    res.status(500).json({ message: "Error fetching customer data" });
  }
});

module.exports = router;
