const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { createError } = require("../error.js");

const User = require("../models/User.js");
const Workout = require("../models/Workout.js");

const admin = require("../firebaseAdmin");
const { validateEmail, validatePassword } = require("../utils/validators");

/* =========================
   HELPERS
========================= */

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT, {
    expiresIn: "365d",
  });
};

/* =========================
   AUTH CONTROLLERS
========================= */

// ---------- EMAIL / PASSWORD REGISTER ----------
const UserRegister = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return next(createError(400, "All fields are required"));
    }

    if (!validateEmail(email)) {
      return next(createError(400, "Invalid email format"));
    }

    if (!validatePassword(password)) {
      return next(
        createError(
          400,
          "Password must be 8+ chars with uppercase, number & special character"
        )
      );
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(createError(409, "Email is already in use"));
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      authProvider: "local",
    });

    const token = generateToken(user._id);

    res.status(200).json({ token, user });
  } catch (error) {
    next(error);
  }
};

// ---------- EMAIL / PASSWORD LOGIN ----------
const UserLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createError(400, "Email and password are required"));
    }

    if (!validateEmail(email)) {
      return next(createError(400, "Invalid email format"));
    }

    const user = await User.findOne({ email });
    if (!user) {
      return next(createError(404, "User not found"));
    }

    if (user.authProvider === "google") {
      return next(createError(400, "Please login using Google"));
    }

    const isPasswordCorrect = bcrypt.compareSync(password, user.password);
    if (!isPasswordCorrect) {
      return next(createError(403, "Incorrect password"));
    }

    const token = generateToken(user._id);

    res.status(200).json({ token, user });
  } catch (error) {
    next(error);
  }
};

// ---------- GOOGLE LOGIN / SIGNUP ----------
const UserGoogleLogin = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      return next(createError(400, "Google token is required"));
    }

    // ✅ Verify Google token securely
    const decodedToken = await admin.auth().verifyIdToken(token);
    const { email, name, picture } = decodedToken;

    if (!email) {
      return next(createError(400, "Google account email missing"));
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name,
        email,
        img: picture,
        authProvider: "google",
        password: null,
      });
    }

    const jwtToken = generateToken(user._id);

    res.status(200).json({ token: jwtToken, user });
  } catch (error) {
    console.error("Google Auth Error:", error);
    next(createError(401, "Invalid Google authentication"));
  }
};

/* =========================
   DASHBOARD CONTROLLER
========================= */

const getUserDashboard = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);

    const workouts = await Workout.find({ user: userObjectId });

    /* ---------- TOTALS ---------- */
    const totalCaloriesBurnt = workouts.reduce(
      (sum, w) => sum + (w.caloriesBurned || 0),
      0
    );

    const totalWorkouts = workouts.length;

    const avgCaloriesBurntPerWorkout =
      totalWorkouts > 0 ? totalCaloriesBurnt / totalWorkouts : 0;

    /* ---------- CATEGORY PIE CHART ---------- */
    const categoryMap = {};

    workouts.forEach((w) => {
      if (!w.category) return;
      categoryMap[w.category] = (categoryMap[w.category] || 0) + 1;
    });

    const pieChartData = Object.entries(categoryMap).map(
      ([label, value], index) => ({
        id: index,
        label,
        value,
      })
    );

    res.status(200).json({
      totalCaloriesBurnt,
      totalWorkouts,
      avgCaloriesBurntPerWorkout,
      pieChartData, // ✅ REQUIRED BY FRONTEND
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   WORKOUT CONTROLLERS
========================= */

const getWorkoutsByDate = async (req, res, next) => {
  try {
    const userObjectId = new mongoose.Types.ObjectId(req.user.id);
    const date = req.query.date ? new Date(req.query.date) : new Date();

    const startOfDay = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    const endOfDay = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate() + 1
    );

    const todaysWorkouts = await Workout.find({
      user: userObjectId,
      createdAt: { $gte: startOfDay, $lt: endOfDay },
    }).sort({ createdAt: -1 });

    const totalCaloriesBurnt = todaysWorkouts.reduce(
      (sum, w) => sum + (w.caloriesBurned || 0),
      0
    );

    res.status(200).json({
      todaysWorkouts,
      totalCaloriesBurnt,
    });
  } catch (error) {
    next(error);
  }
};

const addWorkout = async (req, res, next) => {
  try {
    const workout = new Workout({
      user: new mongoose.Types.ObjectId(req.user.id),
      ...req.body, // must include category
    });

    await workout.save();

    res.status(201).json({
      success: true,
      workout,
    });
  } catch (error) {
    next(error);
  }
};

/* =========================
   EXPORTS
========================= */

module.exports = {
  UserRegister,
  UserLogin,
  UserGoogleLogin,
  getUserDashboard,
  getWorkoutsByDate,
  addWorkout,
};
