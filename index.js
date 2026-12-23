
import "dotenv/config";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";

import { connectDB } from "./src/config/db.js";
import { createAuth } from "./src/config/auth.js";
import { authenticate } from "./src/middleware/authenticate.js";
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
import paymentRoutes from "./src/routes/payment.routes.js";
import aiRoutes from "./src/routes/ai.routes.js";
import analyticsRoutes from "./src/routes/analytics.routes.js";

const app = express();

const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  process.env.CLIENT_URL || "https://caterpro.netlify.app",
  "https://caterpro.netlify.app",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

const uniqueOrigins = [...new Set(allowedOrigins)];

app.disable("x-powered-by");

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || uniqueOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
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
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "CaterPro API is running!",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/protected/me", authenticate, (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

app.use("/api/categories", categoryRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/managers", managerRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin/catalog", adminCatalogRoutes);
app.use("/api/admin/management", adminManagementRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use(notFound);
app.use(errorHandler);

try {
  await connectDB();

  authHandler = toNodeHandler(createAuth());

  app.listen(PORT, () => {
    console.log(`CaterPro server running on port ${PORT}`);
    console.log("Allowed frontend origins:", uniqueOrigins);
  });
} catch (error) {
  console.error("Failed to start CaterPro:", error.message);
  process.exit(1);
}
