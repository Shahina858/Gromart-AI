import express from "express";
import multer from "multer";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import {
  getProducts,
  getProductById,     // 🔥 ADD THIS
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

/* =========================
   CUSTOMER ROUTES
========================= */
router.get("/", getProducts);

// 🔥 REQUIRED FOR PRODUCT DETAIL PAGE
router.get("/:id", getProductById);

/* =========================
   STORE MANAGER ROUTES
========================= */
router.post(
  "/",
  authMiddleware,
  roleMiddleware("storeManager"),
  upload.single("image"),
  createProduct
);

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("storeManager"),
  upload.single("image"),
  updateProduct
);

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("storeManager"),
  deleteProduct
);

export default router;
