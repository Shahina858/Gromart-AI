const express = require("express");
const router = express.Router();
const Vendor = require("../models/Vendor");
const Delivery = require("../models/Delivery");

// Get vendor delivery report
router.get("/", async (req, res) => {
  try {
    const vendors = await Vendor.find().populate("productsDelivered");
    const data = vendors.map((v) => ({
      name: v.name,
      contact: v.contact,
      productsDelivered: v.productsDelivered.map((p) => ({
        name: p.name,
        quantity: p.quantity,
      })),
    }));

    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching vendor report" });
  }
});

module.exports = router;
