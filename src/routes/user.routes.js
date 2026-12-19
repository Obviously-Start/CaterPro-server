
import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";

import { updateUserStatusSchema } from "../validators/user.validator.js";

import {
  getAllUsersController,
  updateUserStatusController,
} from "../controllers/user.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("Admin"));

// Admin: View, search and filter users
router.get("/", getAllUsersController);

// Admin: Activate or deactivate user
router.patch(
  "/:id/status",
  validate(updateUserStatusSchema),
  updateUserStatusController
);

export default router;
