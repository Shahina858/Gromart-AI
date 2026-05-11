// controllers/aiController.js
const axios = require("axios");

exports.getRecipe = async (req, res) => {
  try {
    const { mealName, ingredients } = req.body;
    res.json({ recipe: `Recipe for ${mealName} using ${ingredients.join(", ")}` });
  } catch (err) {
    res.status(500).json({ message: "AI recipe error" });
  }
};

exports.calculateCalories = async (req, res) => {
  try {
    const { ingredients } = req.body;
    res.json({ calories: ingredients.length * 50 }); // dummy logic
  } catch (err) {
    res.status(500).json({ message: "AI calorie error" });
  }
};
