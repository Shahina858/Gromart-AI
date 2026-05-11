import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getPantryItems,
  addPantryItem,
  updatePantryItem,
  deletePantryItem,
  getPantryFromOrders,
} from "../controllers/pantryController.js";

const router = express.Router();

/* 🔥 AUTO PANTRY (MUST BE ABOVE :id) */
// router.get("/from-orders", authMiddleware, getPantryFromOrders);
router.get("/from-orders", authMiddleware, getPantryFromOrders);


/* MANUAL PANTRY */
router.get("/", authMiddleware, getPantryItems);
router.post("/", authMiddleware, addPantryItem);
router.put("/:id", authMiddleware, updatePantryItem);
router.delete("/:id", authMiddleware, deletePantryItem);

export default router;
