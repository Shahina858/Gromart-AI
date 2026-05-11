const express = require("express");
const router = express.Router();
const {
  getIngredientsForMeal,
  createMealPlan,
  getMealPlan,
  updateMealPlan,
  deleteMealPlan,
} = require("../controllers/mealPlannerController");

router.get("/ingredients/:mealName", getIngredientsForMeal);
router.post("/:userId", createMealPlan);
router.get("/:userId", getMealPlan);
router.put("/:planId", updateMealPlan);
router.delete("/:planId", deleteMealPlan);

module.exports = router;
