// controllers/mealPlannerController.js
// CommonJS module expected by your project

const MealPlan = require("../models/MealPlan");
// If you use Gemini fallback, keep this; otherwise you can remove it
let genAI;
try {
  const { GoogleGenerativeAI } = require("@google/generative-ai");
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
} catch (e) {
  // it's fine if gemini lib is not present or key missing — fallback will be skipped
  genAI = null;
}

// -----------------------------
// GET ingredients for a meal
// -----------------------------
exports.getIngredientsForMeal = async (req, res) => {
  try {
    let { mealName } = req.params;
    mealName = mealName.trim();

    // First search by meal name
    let apiUrl = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(mealName)}`;
    let response = await fetch(apiUrl);
    let data = await response.json();

    // If empty, fallback: search meals containing ingredient name
    if (!data.meals) {
      console.log("🔍 No direct match, searching by ingredient...");
      apiUrl = `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(mealName)}`;
      response = await fetch(apiUrl);
      let listData = await response.json();

      if (listData.meals && listData.meals.length > 0) {
        // Get details of first matching dish
        const firstId = listData.meals[0].idMeal;
        apiUrl = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${firstId}`;
        response = await fetch(apiUrl);
        data = await response.json();
      }
    }

    let ingredients = [];
    let image = null, category = null, area = null;

    if (data.meals && data.meals.length > 0) {
      const meal = data.meals[0];

      ingredients = Array.from({ length: 20 }, (_, i) => meal[`strIngredient${i + 1}`])
        .filter(Boolean)
        .map((ing) => ing.trim());

      image = meal.strMealThumb;
      category = meal.strCategory;
      area = meal.strArea;
    }

    res.json({ mealName, ingredients, image, category, area });

  } catch (err) {
    console.error("Error fetching meal data:", err);
    res.status(500).json({ message: "Error fetching meal data" });
  }
};


// -----------------------------
// CREATE meal plan
// POST /meal-planner/:userId
// -----------------------------
exports.createMealPlan = async (req, res) => {
  try {
    const { userId } = req.params;
    const { meals } = req.body;
    if (!userId) return res.status(400).json({ message: "UserId required" });

    const mealPlan = await MealPlan.create({ userId, meals: meals || [] });
    return res.status(201).json(mealPlan);
  } catch (err) {
    console.error("Error creating meal plan:", err);
    return res.status(500).json({ message: "Error creating meal plan" });
  }
};

// -----------------------------
// GET meal plan for a user
// GET /meal-planner/:userId
// -----------------------------
exports.getMealPlan = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!userId) return res.status(400).json({ message: "UserId required" });

    const plan = await MealPlan.findOne({ userId });
    if (!plan) return res.status(404).json({ message: "Meal plan not found" });
    return res.json(plan);
  } catch (err) {
    console.error("Error fetching meal plan:", err);
    return res.status(500).json({ message: "Error fetching meal plan" });
  }
};

// -----------------------------
// UPDATE meal plan
// PUT /meal-planner/:planId
// -----------------------------
exports.updateMealPlan = async (req, res) => {
  try {
    const { planId } = req.params;
    const { meals } = req.body;
    if (!planId) return res.status(400).json({ message: "planId required" });

    const updated = await MealPlan.findByIdAndUpdate(planId, { meals: meals || [] }, { new: true });
    if (!updated) return res.status(404).json({ message: "Meal plan not found" });
    return res.json(updated);
  } catch (err) {
    console.error("Error updating meal plan:", err);
    return res.status(500).json({ message: "Error updating meal plan" });
  }
};

// -----------------------------
// DELETE meal plan
// DELETE /meal-planner/:planId
// -----------------------------
exports.deleteMealPlan = async (req, res) => {
  try {
    const { planId } = req.params;
    if (!planId) return res.status(400).json({ message: "planId required" });

    const deleted = await MealPlan.findByIdAndDelete(planId);
    if (!deleted) return res.status(404).json({ message: "Meal plan not found" });
    return res.json({ message: "Meal plan deleted successfully" });
  } catch (err) {
    console.error("Error deleting meal plan:", err);
    return res.status(500).json({ message: "Error deleting meal plan" });
  }
};
