import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

/* ==========================
   CREATE ORDER (MULTI-STORE FULL SUPPORT)
========================== */
export const createOrder = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      totalPrice,
      paymentMethod,
    } = req.body;

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({ message: "No order items" });
    }

    if (!["COD", "ONLINE"].includes(paymentMethod)) {
      return res.status(400).json({ message: "Invalid payment method" });
    }

    /* ---------- NORMALIZE ITEMS ---------- */
    const normalizedItems = orderItems.map((item) => ({
      product: item.product,
      quantity: Number(item.quantity),
      price: Number(item.price),
    }));

    /* ---------- FETCH PRODUCTS ---------- */
    const products = await Product.find({
      _id: { $in: normalizedItems.map((i) => i.product) },
    });

    if (products.length !== normalizedItems.length) {
      return res.status(400).json({ message: "Invalid product in cart" });
    }

    /* ---------- GROUP ITEMS BY STORE ---------- */
    const storeMap = {};

    normalizedItems.forEach((item) => {
      const product = products.find(
        (p) => p._id.toString() === item.product.toString()
      );

      const storeId = product.storeId.toString();

      if (!storeMap[storeId]) {
        storeMap[storeId] = {
          items: [],
          total: 0,
        };
      }

      storeMap[storeId].items.push(item);
      storeMap[storeId].total += item.price * item.quantity;
    });

    const createdOrders = [];

    /* ---------- CREATE ORDER PER STORE ---------- */
    for (const storeId of Object.keys(storeMap)) {
      const { items, total } = storeMap[storeId];

      /* ----- STOCK CHECK ----- */
      for (const item of items) {
        const product = products.find(
          (p) => p._id.toString() === item.product.toString()
        );

        if (!product || product.stock < item.quantity) {
          return res.status(400).json({
            message: `Insufficient stock for ${product?.title}`,
          });
        }
      }

      /* ----- FIND DELIVERY AGENT ----- */
      const deliveryAgent = await User.findOne({
        role: "deliveryAgent",
        storeId,
        active: true,
      });

      /* ----- CREATE ORDER ----- */
      const order = await Order.create({
        user: req.user._id,
        storeId,
        orderItems: items,
        shippingAddress,
        totalPrice: total,
        paymentMethod,
        deliveryStatus: "placed",
        deliveryAgent: deliveryAgent?._id || null,
      });

      /* ----- UPDATE STOCK ----- */
      await Product.bulkWrite(
        items.map((item) => ({
          updateOne: {
            filter: { _id: item.product },
            update: { $inc: { stock: -item.quantity } },
          },
        }))
      );

      createdOrders.push(order);
    }

    res.status(201).json({
      message: "Orders placed successfully",
      orders: createdOrders,
    });
  } catch (error) {
    console.error("❌ Order creation error:", error);
    res.status(500).json({ message: "Order failed" });
  }
};

/* ==========================
   GET MY ORDERS
========================== */
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("orderItems.product")
      .populate("storeId")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};

/* ==========================
   CANCEL ORDER
========================== */
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("orderItems.product");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.deliveryStatus !== "placed") {
      return res
        .status(400)
        .json({ message: "Only placed orders can be cancelled" });
    }

    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: item.quantity },
      });
    }

    order.deliveryStatus = "cancelled";

    if (order.paymentMethod === "ONLINE") {
      order.paymentStatus = "refunded";
    }

    await order.save();

    res.json({ message: "Order cancelled successfully" });
  } catch {
    res.status(500).json({ message: "Cancel failed" });
  }
};
