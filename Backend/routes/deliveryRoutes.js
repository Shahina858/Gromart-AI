import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import {
  getDeliveryDashboard,
  getDeliveryList,
  updateDeliveryStatus,
} from "../controllers/deliveryController.js";

const router = express.Router();

/* =====================================================
   🔒 DELIVERY AGENT ONLY
===================================================== */
router.use(authMiddleware);
router.use(roleMiddleware("deliveryAgent"));

/* ================= DASHBOARD ================= */
router.get("/dashboard", getDeliveryDashboard);

/* ================= DELIVERY LIST ================= */
router.get("/list", getDeliveryList);

/* ================= UPDATE STATUS ================= */
router.put("/update/:id", updateDeliveryStatus);

export default router;
