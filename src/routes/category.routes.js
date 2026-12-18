
import express from "express";

import {
  getCategories,
  getCategory,
  addCategory,
  editCategory,
  removeCategory,
} from "../controllers/category.controller.js";

import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";

import {
  createCategorySchema,
  updateCategorySchema,
} from "../validators/category.validator.js";

const router = express.Router();

// Public routes
router.get("/", getCategories);
router.get("/:id", getCategory);

// Admin-only routes
router.post(
  "/",
  authenticate,
  authorize("Admin"),
  validate(createCategorySchema),
  addCategory
);

router.patch(
  "/:id",
  authenticate,
  authorize("Admin"),
  validate(updateCategorySchema),
  editCategory
);

router.delete(
  "/:id",
  authenticate,
  authorize("Admin"),
  removeCategory
);

export default router;
