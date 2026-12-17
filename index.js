
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./src/config/db.js";
import { createAuth } from "./src/config/auth.js";
import { toNodeHandler } from "better-auth/node";

import { authenticate } from "./src/middleware/authenticate.js";
import { authorize } from "./src/middleware/authorize.js";

import categoryRoutes from "./src/routes/category.routes.js";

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

// JWT Authentication Test
app.get("/api/protected/me", authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication successful.",
    user: req.user,
  });
});

// Admin-only Authorization Test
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

// Category Routes
app.use("/api/categories", categoryRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

app.use((err, req, res, next) => {
  console.error("Server Error:", err);

  res.status(err.status || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error."
        : err.message || "Something went wrong.",
  });
});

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
