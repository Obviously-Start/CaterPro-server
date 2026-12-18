
import express from "express";

import {
  getPackages,
  getPackage,
  getMyPackages,
  addPackage,
  editPackage,
  removePackage,
} from "../controllers/package.controller.js";

import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";

import {
  createPackageSchema,
  updatePackageSchema,
} from "../validators/package.validator.js";

const router = express.Router();

// Public routes
router.get("/", getPackages);

// Manager routes
router.get(
  "/mine",
  authenticate,
  authorize("Manager"),
  getMyPackages
);

router.post(
  "/",
  authenticate,
  authorize("Manager"),
  validate(createPackageSchema),
  addPackage
);

router.patch(
  "/:id",
  authenticate,
  authorize("Manager"),
  validate(updatePackageSchema),
  editPackage
);

router.delete(
  "/:id",
  authenticate,
  authorize("Manager"),
  removePackage
);

// Public package details
router.get("/:id", getPackage);

export default router;
