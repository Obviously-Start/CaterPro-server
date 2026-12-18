
import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";

import { createReviewSchema } from "../validators/review.validator.js";

import {
  createReviewController,
  getPackageReviewsController,
  getCustomerReviewsController,
} from "../controllers/review.controller.js";

const router = Router();

// Public: View package reviews
router.get(
  "/package/:packageId",
  getPackageReviewsController
);

// Protected routes
router.use(authenticate);

// Customer: Submit review
router.post(
  "/",
  authorize("Customer"),
  validate(createReviewSchema),
  createReviewController
);

// Customer: View own reviews
router.get(
  "/my",
  authorize("Customer"),
  getCustomerReviewsController
);

export default router;
