
import dotenv from "dotenv";

if (process.env.NODE_ENV !== "production") {
  dotenv.config();
}

import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import connectDB from "./config/db.js";
import errorHandler, { notFound } from "./middleware/errorHandler.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import toolRoutes from "./routes/toolRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import accessRoutes from "./routes/accessRoutes.js";
import offboardingRoutes from "./routes/offboardingRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";

const app = express();

// Render reverse proxy configuration
app.set("trust proxy", 1);

// Frontend URL configuration
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.CLIENT_URL
].filter(Boolean);

const corsOptions = {
  origin: function (origin, cb) {
    if (!origin || allowedOrigins.includes(origin)) {
      return cb(null, true);
    }

    return cb(new Error("CORS origin not allowed: " + origin));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

// Middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors(corsOptions));
app.use(express.json());
app.use(cookieParser());

// Rate limiter
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false
  })
);

// Root route
app.get("/", function (req, res) {
  res.status(200).json({
    success: true,
    message: "AccessTrail API is running!",
    health: "/api/health"
  });
});

// Health check
app.get("/api/health", function (req, res) {
  res.status(200).json({
    success: true,
    data: {
      status: "ok"
    },
    message: "AccessTrail server is running"
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tools", toolRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/access", accessRoutes);
app.use("/api/offboardings", offboardingRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/audit-logs", auditRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server after MongoDB connection
const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", function () {
      console.log("AccessTrail server listening on port " + PORT);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
