import Product from "../models/Product.js";
import cloudinary from "cloudinary";
import fs from "fs";

cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/* =========================
   GET PRODUCTS (CUSTOMER)
========================= */
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch products" });
  }
};

/* =========================
   CREATE PRODUCT (STORE MANAGER)
========================= */
export const createProduct = async (req, res) => {
  try {
    if (!req.user?.storeId) {
      return res.status(400).json({ message: "Store not assigned to user" });
    }

    let imageUrl = "";

    if (req.file) {
      const upload = await cloudinary.v2.uploader.upload(req.file.path, {
        folder: "products",
      });
      imageUrl = upload.secure_url;
      fs.unlinkSync(req.file.path);
    }

    const product = await Product.create({
      title: req.body.title,
      price: Number(req.body.price),
      description: req.body.description,
      category: req.body.category,
      stock: Number(req.body.stock) || 0,
      image: imageUrl,

      // 🔥 CORE FIX
      storeId: req.user.storeId,
    });

    res.status(201).json(product);
  } catch (err) {
    console.error("Create product error:", err);
    res.status(500).json({ message: "Failed to create product" });
  }
};

/* =========================
   UPDATE PRODUCT
========================= */
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      storeId: req.user.storeId,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.title = req.body.title ?? product.title;
    product.price = Number(req.body.price ?? product.price);
    product.description = req.body.description ?? product.description;
    product.category = req.body.category ?? product.category;

    if (req.body.stock !== undefined) {
      product.stock = Number(req.body.stock);
    }

    if (req.file) {
      const upload = await cloudinary.v2.uploader.upload(req.file.path, {
        folder: "products",
      });
      product.image = upload.secure_url;
      fs.unlinkSync(req.file.path);
    }

    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Failed to update product" });
  }
};

/* =========================
   DELETE PRODUCT
========================= */
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      storeId: req.user.storeId,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete product" });
  }
};
/* =========================
   GET PRODUCT BY ID (CUSTOMER)
========================= */
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (err) {
    console.error("Get product by id error:", err);
    res.status(500).json({ message: "Failed to fetch product" });
  }
};
