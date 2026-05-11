const express = require("express");
const router = express.Router();
const Report = require("../models/Report");
const Product = require("../models/Product");
const Order = require("../models/Order");

// Get overall report (profit, stock, sales)
router.get("/", async (req, res) => {
  try {
    const products = await Product.find();
    const orders = await Order.find().populate("user product");

    const reportData = products.map((p) => {
      const soldItems = orders.filter((o) =>
        o.items.some((i) => i.product.toString() === p._id.toString())
      );

      const totalSold = soldItems.reduce((sum, o) => {
        const item = o.items.find((i) => i.product.toString() === p._id.toString());
        return sum + (item ? item.quantity : 0);
      }, 0);

      const revenue = totalSold * p.price;
      const profit = revenue - p.costPrice * totalSold;

      return {
        product: p.name,
        stock: p.stock,
        totalSold,
        revenue,
        profit,
      };
    });

    res.json(reportData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching report" });
  }
});

module.exports = router;
