import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Store from "../models/Store.js";

/* ===============================
   ADMIN SUMMARY
================================ */
// export const getAdminSummary = async (req, res) => {
//   try {
//     const users = await User.countDocuments({ role: "customer" });
//     const stores = await Store.countDocuments();
//     const orders = await Order.countDocuments();

//     const revenueAgg = await Order.aggregate([
//       { $match: { paymentStatus: "paid" } },
//       { $group: { _id: null, total: { $sum: "$totalPrice" } } },
//     ]);

//     res.json({
//       users,
//       stores,
//       orders,
//       revenue: revenueAgg[0]?.total || 0,
//     });
//   } catch {
//     res.status(500).json({ message: "Admin summary failed" });
//   }
// };

/* ===============================
   SALES STATS
================================ */
export const getAdminSalesStats = async (req, res) => {
  try {
    const data = await Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          sales: { $sum: "$totalPrice" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const MONTHS = [
      "Jan","Feb","Mar","Apr","May","Jun",
      "Jul","Aug","Aug","Sep","Oct","Nov","Dec"
    ];

    res.json(
      data.map((d) => ({
        month: MONTHS[d._id - 1],
        sales: d.sales,
      }))
    );
  } catch {
    res.status(500).json({ message: "Sales stats failed" });
  }
};

/* ===============================
   TOP PRODUCTS
================================ */
export const getAdminTopProducts = async (req, res) => {
  try {
    const data = await Order.aggregate([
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
          name: { $first: "$product.name" },
          sales: { $sum: "$orderItems.quantity" },
        },
      },
      { $sort: { sales: -1 } },
      { $limit: 5 },
    ]);

    res.json(data);
  } catch {
    res.status(500).json({ message: "Top products failed" });
  }
};

/* ===============================
   RECENT ORDERS
================================ */
export const getAdminRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate("user", "name")
      .populate("orderItems.product", "title"); // 🔥 FIX HERE

    res.json(
      orders.map((o) => ({
        customer: o.user?.name || "Customer",

        // 🔥 USE product.title (NOT name)
        product:
          o.orderItems?.length > 0
            ? o.orderItems
                .map((i) => i.product?.title)
                .filter(Boolean)
                .join(", ")
            : "Product",

        amount: o.totalPrice,
        status: o.deliveryStatus,
        date: o.createdAt,
      }))
    );
  } catch (err) {
    console.error("❌ Recent orders failed:", err);
    res.status(500).json({ message: "Recent orders failed" });
  }
};

/* ===============================
   USERS
================================ */
export const getAllUsers = async (req, res) => {
  const users = await User.find()
    .select("name email role active createdAt")
    .sort({ createdAt: -1 });

  res.json(users);
};

export const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.active = !user.active;
  await user.save();

  res.json({ active: user.active });
};

/* ===============================
   STORES ✅✅✅
================================ */
export const getAdminSummary = async (req, res) => {
  try {
    const users = await User.countDocuments();
    const stores = await Store.countDocuments();
    const orders = await Order.countDocuments();

    const revenueAgg = await Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]);

    res.json({
      users,
      stores,
      orders,
      revenue: revenueAgg[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: "Admin summary failed" });
  }
};

/* ===============================
   🏪 GET ALL STORES
================================ */
export const getAllStores = async (req, res) => {
  try {
    const stores = await Store.find()
      .populate("owner", "name email");

    res.json(stores);
  } catch (err) {
    console.error("❌ Fetch stores error:", err);
    res.status(500).json({ message: "Failed to fetch stores" });
  }
};

/* ===============================
   ✅ APPROVE STORE
================================ */
export const approveStore = async (req, res) => {
  try {
    const store = await Store.findById(req.params.id);
    if (!store) {
      return res.status(404).json({ message: "Store not found" });
    }

    store.approved = true;
    await store.save();

    res.json(store);
  } catch (err) {
    res.status(500).json({ message: "Failed to approve store" });
  }
};/* ===============================
   🏪 STORE-WISE SALES (ADMIN)
================================ */
export const getAdminStoreWiseSales = async (req, res) => {
  try {
    const data = await Order.aggregate([
      { $match: { paymentStatus: "paid" } },

      {
        $group: {
          _id: "$storeId",
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: "$totalPrice" },
        },
      },

      {
        $lookup: {
          from: "stores",
          localField: "_id",
          foreignField: "_id",
          as: "store",
        },
      },

      { $unwind: "$store" },

      {
        $project: {
          _id: 0,
          storeId: "$store._id",
          storeName: "$store.name",
          totalOrders: 1,
          totalRevenue: 1,
        },
      },

      { $sort: { totalRevenue: -1 } },
    ]);

    res.json(data);
  } catch (err) {
    console.error("❌ Store-wise sales error:", err);
    res.status(500).json({ message: "Failed to fetch store-wise sales" });
  }
};
export const assignDeliveryAgentToStore = async (req, res) => {
  const { agentId, storeId } = req.body;

  const agent = await User.findById(agentId);
  if (!agent || agent.role !== "deliveryAgent") {
    return res.status(400).json({ message: "Invalid delivery agent" });
  }

  const store = await Store.findById(storeId);
  if (!store) {
    return res.status(404).json({ message: "Store not found" });
  }

  agent.storeId = storeId;
  await agent.save();

  res.json({
    message: "Delivery agent assigned successfully",
    agentId,
    storeId,
  });
};