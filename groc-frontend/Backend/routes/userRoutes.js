import express from "express";
import {
   registerUser,
   loginUser,
   forgotPassword,
   resetPassword,
   changePassword,
   updateProfile,
} from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

/* =========================
   AUTH
========================= */
router.post("/register", registerUser);
router.post("/login", loginUser);

/* =========================
   PASSWORD RESET (PUBLIC)
========================= */
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

/* =========================
   CHANGE PASSWORD (PRIVATE)
========================= */
router.put("/change-password", authMiddleware, changePassword);
router.put("/profile", authMiddleware, updateProfile);

export default router;
