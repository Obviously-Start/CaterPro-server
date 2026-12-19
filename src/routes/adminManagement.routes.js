
import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";

import {
  getAdminBookingsController,
  getAdminBookingByIdController,
  getAdminTransactionsController,
} from "../controllers/adminManagement.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("Admin"));

// Booking management
router.get(
  "/bookings",
  getAdminBookingsController
);

router.get(
  "/bookings/:id",
  getAdminBookingByIdController
);

// Transaction management
router.get(
  "/transactions",
  getAdminTransactionsController
);

export default router;
