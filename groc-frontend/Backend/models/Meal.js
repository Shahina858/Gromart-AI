const mongoose = require("mongoose");

const mealSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  ingredients: [String],
});

module.exports = mongoose.model("Meal", mealSchema);
