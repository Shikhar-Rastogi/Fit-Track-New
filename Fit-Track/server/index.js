const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

/* ===================== LOAD ENV (IMPORTANT) ===================== */

dotenv.config({ path: path.resolve(__dirname, ".env") });

/* ===================== ROUTES ===================== */
const UserRoutes = require("./routes/User.js");
const ChatRoutes = require("./routes/chat.js");

const app = express();

/* ===================== MIDDLEWARE ===================== */

const allowedOrigins = ["http://localhost:5173"];

app.set("trust proxy", 1);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (Postman, mobile apps)
      if (!origin) return callback(null, true);

      // Allow localhost
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // Allow all Vercel deployments
      if (origin.endsWith(".vercel.app")) {
        return callback(null, true);
      }

      return callback(
        new Error(`CORS blocked for origin: ${origin}`)
      );
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));

/* ===================== ROUTES ===================== */

app.use("/api/user", UserRoutes);
app.use("/api/chat", ChatRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

// Root
app.get("/", (req, res) => {
  res.status(200).json({ message: "Server running" });
});

/* ===================== ERROR HANDLER ===================== */

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Something went wrong";

  console.error(" Error:", message);

  res.status(status).json({
    success: false,
    status,
    message,
  });
});

/* ===================== DATABASE ===================== */

const connectDB = async () => {
  try {
    mongoose.set("strictQuery", true);

    if (!process.env.MONGODB_URL) {
      throw new Error("MONGODB_URL missing in .env");
    }

    await mongoose.connect(process.env.MONGODB_URL);
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("MongoDB connection failed");
    console.error(error.message);
    process.exit(1);
  }
};

/* ===================== SERVER START ===================== */

const PORT = process.env.PORT || 8080;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
