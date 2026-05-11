// routes/aiRoutes.js
const express = require("express");
const router = express.Router();
const { getRecipe, calculateCalories } = require("../controllers/aiController");

router.post("/recipe", getRecipe);
router.post("/calories", calculateCalories);

module.exports = router;
