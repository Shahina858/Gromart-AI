import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
  getStoreDashboard,
  getStoreCustomers,
  getProductsReport,
  getDeliveryStatus,
  getMonthlyAnalytics,
  getAllOrdersForStore,
  getStoreInventory,
  updateProductStock,
} from "../controllers/StoreManagerController.js";

const router = express.Router();

/* =====================================================
   🔒 STORE MANAGER ONLY
===================================================== */
// router.use(authMiddleware, roleMiddleware("storeManager"));
router.use(authMiddleware, roleMiddleware("storeManager"));

/* ================= DASHBOARD ================= */
// GET /api/store-manager/dashboard
router.get("/dashboard", getStoreDashboard);

/* ================= ORDERS ================= */
// GET /api/store-manager/orders
router.get("/orders", getAllOrdersForStore);

/* ================= CUSTOMERS ================= */
// GET /api/store-manager/customers
router.get("/customers", getStoreCustomers);

/* ================= PRODUCTS REPORT ================= */
// GET /api/store-manager/products-report
router.get("/products-report", getProductsReport);

/* ================= INVENTORY ================= */
// GET /api/store-manager/inventory
router.get("/inventory", getStoreInventory);

// PUT /api/store-manager/inventory/:id/stock
router.put("/inventory/:id/stock", updateProductStock);

/* ================= DELIVERY STATUS ================= */
// GET /api/store-manager/delivery-status
router.get("/delivery-status", getDeliveryStatus);

/* ================= MONTHLY ANALYTICS ================= */
// GET /api/store-manager/analytics
router.get("/analytics", getMonthlyAnalytics);

export default router;
