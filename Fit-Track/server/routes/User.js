const express = require("express");
const {
  UserLogin,
  UserRegister,
  UserGoogleLogin,
  addWorkout,
  getUserDashboard,
  getWorkoutsByDate,
} = require("../controllers/User.js");

const { verifyToken } = require("../middleware/verifyToken.js");

const router = express.Router();

/* ---------- AUTH ROUTES ---------- */

router.post("/signup", UserRegister);
router.post("/signin", UserLogin);

// ✅ GOOGLE LOGIN (THIS IS THE ONE YOUR FRONTEND CALLS)
router.post("/google", UserGoogleLogin);

/* ---------- PROTECTED ROUTES ---------- */

router.get("/dashboard", verifyToken, getUserDashboard);
router.get("/workout", verifyToken, getWorkoutsByDate);
router.post("/workout", verifyToken, addWorkout);

module.exports = router;
