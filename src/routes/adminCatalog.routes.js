
import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";

import {
  updateVisibilitySchema,
} from "../validators/adminCatalog.validator.js";

import {
  getAdminCategoriesController,
  getAdminPackagesController,
  updateCategoryVisibilityController,
  updatePackageVisibilityController,
} from "../controllers/adminCatalog.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("Admin"));

// Category management
router.get(
  "/categories",
  getAdminCategoriesController
);

router.patch(
  "/categories/:id/status",
  validate(updateVisibilitySchema),
  updateCategoryVisibilityController
);

// Package management
router.get(
  "/packages",
  getAdminPackagesController
);

router.patch(
  "/packages/:id/status",
  validate(updateVisibilitySchema),
  updatePackageVisibilityController
);

export default router;
