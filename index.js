
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./src/config/db.js";
import { createAuth } from "./src/config/auth.js";
import { toNodeHandler } from "better-auth/node";

import { authenticate } from "./src/middleware/authenticate.js";
import { authorize } from "./src/middleware/authorize.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";

import categoryRoutes from "./src/routes/category.routes.js";

import packageRoutes from "./src/routes/package.routes.js";

import bookingRoutes from "./src/routes/booking.routes.js";

import reviewRoutes from "./src/routes/review.routes.js";

import managerRoutes from "./src/routes/manager.routes.js";

import userRoutes from "./src/routes/user.routes.js";

import adminCatalogRoutes from "./src/routes/adminCatalog.routes.js";

import adminManagementRoutes from "./src/routes/adminManagement.routes.js";



dotenv.config();


const app = express();

const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

app.disable("x-powered-by");

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);

let authHandler;

app.all("/api/auth/*splat", (req, res, next) => {
  if (!authHandler) {
    return res.status(503).json({
      success: false,
      message: "Authentication service is not ready.",
    });
  }

  return authHandler(req, res, next);
});

app.use(express.json({ limit: "10mb" }));

// Server health
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CaterPro API is running!",
  });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CaterPro server is healthy.",
    timestamp: new Date().toISOString(),
  });
});

// Protected user route
app.get("/api/protected/me", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication successful.",
    user: req.user,
  });
});

// Admin authorization test
app.get(
  "/api/admin/test",
  authenticate,
  authorize("Admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Admin authorization successful.",
    });
  }
);

// API routes
app.use("/api/categories", categoryRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/managers", managerRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin/catalog", adminCatalogRoutes);
app.use("/api/admin/management", adminManagementRoutes);

// 404 and centralized error handling
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDB();

    const auth = createAuth();
    authHandler = toNodeHandler(auth);

    app.listen(PORT, () => {
      console.log("Better Auth initialized successfully.");
      console.log(`CaterPro server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start CaterPro:", error.message);
    process.exit(1);
  }
};

startServer();
