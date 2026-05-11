import Pantry from "../models/Pantry.js";
import Order from "../models/Order.js";
const CATEGORY_EXPIRY_MAP = {
  dairy: 2,
  meat: 3,
  fish: 3,
  "fruits & vegitables": 5,
  snacks: 180,
  beverages: 180,
  stationary: 365,
  household: 365,
};

const normalizeCategory = (cat) => {
  if (!cat) return "general";
  const c = cat.toLowerCase();

  if (c.includes("dairy") || c.includes("milk")) return "dairy";
  if (c.includes("meat") || c.includes("chicken")) return "meat";
  if (c.includes("fish") || c.includes("prawn")) return "fish";
  if (c.includes("snack")) return "snacks";
  if (c.includes("beverage") || c.includes("drink")) return "beverages";
  if (c.includes("station")) return "stationary";
  if (c.includes("house")) return "household";
  if (c.includes("fruit") || c.includes("veg"))
    return "fruits & vegitables";

  return "general";
};

const getExpiryDaysByCategory = (category) =>
  CATEGORY_EXPIRY_MAP[category] ?? 7;


/* ============================
   GET USER PANTRY (MANUAL)
============================ */
export const getPantryItems = async (req, res) => {
  try {
    const items = await Pantry.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(items);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch pantry items" });
  }
};

/* ============================
   ADD ITEM (MANUAL)
============================ */
export const addPantryItem = async (req, res) => {
  try {
    const { name, quantity } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Item name required" });
    }

    const item = await Pantry.create({
      user: req.user._id,
      name,
      quantity,
    });

    res.status(201).json(item);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to add pantry item" });
  }
};

/* ============================
   UPDATE ITEM
============================ */
export const updatePantryItem = async (req, res) => {
  try {
    const updated = await Pantry.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update item" });
  }
};

/* ============================
   DELETE ITEM
============================ */
export const deletePantryItem = async (req, res) => {
  try {
    const deleted = await Pantry.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Item not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete item" });
  }
};

/* ============================
   🔥 AUTO PANTRY FROM ORDERS
   GET /api/pantry/from-orders
============================ */
export const getPantryFromOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await Order.find({
      user: userId,
      deliveryStatus: "delivered",
    })
      .populate("orderItems.product")
      .sort({ updatedAt: -1 });

    const pantryItems = [];

    orders.forEach((order) => {
      order.orderItems.forEach((item) => {
        const product = item.product;

        if (!product) return;

        const category = normalizeCategory(product.category);
        const expiryDays = getExpiryDaysByCategory(category);

        pantryItems.push({
          _id: `${order._id}-${product._id}`,
          productId: product._id,
          name: product.title,
          category,                 // ✅ FIXED
          image: product.image || "",
          quantity: item.quantity,
          orderDate: order.updatedAt,
          expiryDays,               // ✅ CATEGORY BASED
          source: "order",
        });
      });
    });

    res.json(pantryItems);
  } catch (error) {
    console.error("❌ Pantry fetch error:", error);
    res.status(500).json({ message: "Failed to fetch pantry" });
  }
};