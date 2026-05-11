
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

/* =========================
   GET CART
========================= */
export const getCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate("items.product", "title price image");

  res.json(cart || { items: [] });
};

/* =========================
   ADD TO CART
========================= */
export const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product)
    return res.status(400).json({ message: "Invalid product" });

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [],
    });
  }

  const existing = cart.items.find(
    (i) => i.product.toString() === productId
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({
      product: productId,
      quantity,
      price: product.price,
    });
  }

  await cart.save();
  res.json(cart);
};

/* =========================
   UPDATE QUANTITY
========================= */
export const updateCartItem = async (req, res) => {
  const { productId, quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: "Cart not found" });

  const item = cart.items.find(
    (i) => i.product.toString() === productId
  );

  if (!item)
    return res.status(404).json({ message: "Item not in cart" });

  item.quantity = quantity;
  await cart.save();

  res.json(cart);
};

/* =========================
   REMOVE ITEM
========================= */
export const removeFromCart = async (req, res) => {
  const { productId } = req.params;

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { items: { product: productId } } },
    { new: true }
  );

  res.json(cart);
};

/* =========================
   CLEAR CART
========================= */
export const clearCart = async (req, res) => {
  await Cart.findOneAndDelete({ user: req.user._id });
  res.json({ message: "Cart cleared" });
};
