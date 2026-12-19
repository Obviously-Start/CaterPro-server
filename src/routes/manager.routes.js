
import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";

import {
  managerApplicationSchema,
  managerDecisionSchema,
} from "../validators/manager.validator.js";

import {
  submitManagerApplicationController,
  getManagerApplicationsController,
  decideManagerApplicationController,
} from "../controllers/manager.controller.js";

const router = Router();

router.use(authenticate);

// Customer submits application
router.post(
  "/apply",
  authorize("Customer"),
  validate(managerApplicationSchema),
  submitManagerApplicationController
);

// Admin views applications
router.get(
  "/applications",
  authorize("Admin"),
  getManagerApplicationsController
);

// Admin approves or rejects application
router.patch(
  "/applications/:id/decision",
  authorize("Admin"),
  validate(managerDecisionSchema),
  decideManagerApplicationController
);

export default router;
