import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

/* =====================================================
   DASHBOARD (STORE-SPECIFIC)
===================================================== */
export const getStoreDashboard = async (req, res) => {
  try {
    // 🔒 Ensure store is assigned
    if (!req.user || !req.user.storeId) {
      return res.status(400).json({
        message: "Store not assigned to this manager",
      });
    }

    // ✅ storeId is ALREADY ObjectId
    const storeId = req.user.storeId;

    /* ======================
       BASIC STATS
    ====================== */
    const [totalOrders, totalProducts] = await Promise.all([
      Order.countDocuments({ storeId }),
      Product.countDocuments({ storeId }),
    ]);

    const customerIds = await Order.distinct("user", { storeId });
    const totalCustomers = customerIds.length;

    /* ======================
       TOTAL SALES
    ====================== */
    const salesAgg = await Order.aggregate([
      { $match: { storeId, paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]);

    const totalSales = salesAgg[0]?.total || 0;

    /* ======================
       MONTHLY REVENUE
    ====================== */
    const revenueAgg = await Order.aggregate([
      { $match: { storeId, paymentStatus: "paid" } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          value: { $sum: "$totalPrice" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const MONTHS = [
      "Jan","Feb","Mar","Apr","May","Jun",
      "Jul","Aug","Sep","Oct","Nov","Dec"
    ];

    const revenueData = revenueAgg.map(r => ({
      name: MONTHS[r._id - 1],
      value: r.value,
    }));

    /* ======================
       RECENT ORDERS
    ====================== */
    const recentOrders = await Order.find({ storeId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name")
      .populate("orderItems.product", "title")
      .select("totalPrice deliveryStatus createdAt user orderItems");

    res.json({
      stats: {
        sales: totalSales,
        orders: totalOrders,
        products: totalProducts,
        customers: totalCustomers,
      },
      revenueData,
      recentOrders,
    });
  } catch (error) {
    console.error("❌ Dashboard Error:", error);
    res.status(500).json({
      message: "Failed to load dashboard",
    });
  }
};

/* =====================================================
   ALL ORDERS (STORE ONLY)
===================================================== */
export const getAllOrdersForStore = async (req, res) => {
  try {
    const orders = await Order.find({ storeId: req.user.storeId })
      .sort({ createdAt: -1 })
      .populate("user", "name email")
      .populate("deliveryAgent", "name")
      .populate("orderItems.product", "title price image");

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};

/* =====================================================
   CUSTOMER ANALYTICS (STORE ONLY)
===================================================== */
export const getStoreCustomers = async (req, res) => {
  try {
    const orders = await Order.find({
      paymentStatus: "paid",
      storeId: req.user.storeId,
    })
      .populate("user", "name email")
      .populate("orderItems.product", "title image")
      .sort({ createdAt: -1 });

    const customerMap = {};

    orders.forEach(order => {
      if (!order.user) return;

      const id = order.user._id.toString();

      if (!customerMap[id]) {
        customerMap[id] = {
          _id: id,
          name: order.user.name,
          email: order.user.email,
          address: order.shippingAddress?.address || "",
          purchases: [],
        };
      }

      order.orderItems.forEach(item => {
        customerMap[id].purchases.push({
          productName: item.product?.title || "Unknown",
          productImage: item.product?.image || "",
          quantity: item.quantity,
          price: item.price,
          date: order.createdAt,
        });
      });
    });

    res.json(Object.values(customerMap));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch customers" });
  }
};

/* =====================================================
   STORE INVENTORY (STORE ONLY)
===================================================== */
export const getStoreInventory = async (req, res) => {
  try {
    const storeId = req.user.storeId;

    const products = await Product.find({ storeId });

    const salesAgg = await Order.aggregate([
      { $match: { paymentStatus: "paid", storeId } },
      { $unwind: "$orderItems" },
      {
        $group: {
          _id: "$orderItems.product",
          sold: { $sum: "$orderItems.quantity" },
        },
      },
    ]);

    const salesMap = {};
    salesAgg.forEach(s => {
      salesMap[s._id.toString()] = s.sold;
    });

    const inventory = products.map(p => ({
      _id: p._id,
      title: p.title,
      category: p.category,
      image: p.image,
      stock: p.stock,
      price: p.price,
      sold: salesMap[p._id.toString()] || 0,
    }));

    res.json(inventory);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch inventory" });
  }
};

/* =====================================================
   UPDATE STOCK (STORE SAFE)
===================================================== */
export const updateProductStock = async (req, res) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, storeId: req.user.storeId },
      { stock: Number(req.body.stock) },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Failed to update stock" });
  }
};

/* =====================================================
   PRODUCTS REPORT (STORE MANAGER)
===================================================== */
export const getProductsReport = async (req, res) => {
  try {
    const storeId = req.user.storeId;

    const report = await Order.aggregate([
      { $match: { storeId } },
      { $unwind: "$orderItems" },

      {
        $lookup: {
          from: "products",
          localField: "orderItems.product",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },

      {
        $group: {
          _id: "$product._id",

          productName: { $first: "$product.title" },
          vendorName: { $first: "$product.vendorName" },

          // 🔥 IMPORTANT FIX
          costPrice: { $first: "$product.costPrice" },
          sellingPrice: { $avg: "$orderItems.price" }, // 👈 avg price
          remainingStock: { $first: "$product.stock" },

          quantitySold: { $sum: "$orderItems.quantity" },

          // ✅ PAYMENT MODE
          paymentMethod: { $first: "$paymentMethod" },

          // ✅ DELIVERY STATUS (latest)
          lastStatus: { $last: "$deliveryStatus" },
        },
      },

      {
        $addFields: {
          profit: {
            $multiply: [
              { $subtract: ["$sellingPrice", "$costPrice"] },
              "$quantitySold",
            ],
          },
        },
      },

      {
        $project: {
          productName: 1,
          vendorName: 1,
          quantitySold: 1,
          remainingStock: 1,
          costPrice: 1,
          sellingPrice: 1,
          profit: 1,
          deliveryStatus: "$lastStatus",
          paymentMethod: 1,
        },
      },

      { $sort: { quantitySold: -1 } },
    ]);

    res.json(report);
  } catch (error) {
    console.error("❌ Report Error:", error);
    res.status(500).json({ message: "Failed to fetch product report" });
  }
};
/* =====================================================
   DELIVERY STATUS (STORE ONLY)
===================================================== */
export const getDeliveryStatus = async (req, res) => {
  try {
    const orders = await Order.find({ storeId: req.user.storeId })
      .select("deliveryStatus totalPrice createdAt")
      .populate("user", "name");

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch delivery status" });
  }
};

/* =====================================================
   MONTHLY ANALYTICS (STORE ONLY)
===================================================== */
export const getMonthlyAnalytics = async (req, res) => {
  try {
    const storeId = req.user.storeId;

    const analytics = await Order.aggregate([
      { $match: { paymentStatus: "paid", storeId } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          orders: { $sum: 1 },
          revenue: { $sum: "$totalPrice" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json(analytics);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch monthly analytics" });
  }
};
