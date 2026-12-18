
import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";

import {
  createBookingSchema,
  updateBookingStatusSchema,
  bookingDecisionSchema,
} from "../validators/booking.validator.js";

import {
  createBookingController,
  getCustomerBookingsController,
  getManagerBookingsController,
  cancelBookingController,
  decideBookingController,
  updateBookingStatusController,
} from "../controllers/booking.controller.js";

const router = Router();

router.use(authenticate);

// Customer routes
router.post(
  "/",
  authorize("Customer"),
  validate(createBookingSchema),
  createBookingController
);

router.get(
  "/my",
  authorize("Customer"),
  getCustomerBookingsController
);

router.patch(
  "/:id/cancel",
  authorize("Customer"),
  cancelBookingController
);

// Manager routes
router.get(
  "/manager",
  authorize("Manager"),
  getManagerBookingsController
);

router.patch(
  "/:id/decision",
  authorize("Manager"),
  validate(bookingDecisionSchema),
  decideBookingController
);

router.patch(
  "/:id/status",
  authorize("Manager"),
  validate(updateBookingStatusSchema),
  updateBookingStatusController
);

export default router;
