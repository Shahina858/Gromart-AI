const express = require("express");
const router = express.Router();

// Import controller safely
const authController = require("../controllers/authController");

// Debug (very important)
console.log("Loaded Auth Controller:", authController);

/*
EXPECTED:
authController = {
   register: function,
   login: function
}
*/
router.get("/me", authMiddleware, (req, res) => {
  res.json(req.user);
});


router.post("/register", authController.register);
router.post("/login", authController.login);

module.exports = router;
