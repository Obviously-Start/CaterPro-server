import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { createPaymentSchema } from "../validators/payment.validator.js";
import { initPayment, completePayment, listPayments } from "../services/payment.service.js";

const router = Router();

router.post("/callback/:result", async (req, res, next) => {
  try {
    const { payment, outcome } = await completePayment(req.params.result, req.body || {});
    res.redirect(303, `${process.env.CLIENT_URL}/dashboard/customer/bookings/${payment.bookingId}?payment=${outcome}`);
  } catch (error) {
    next(error);
  }
});

router.post("/init", authenticate, authorize("Customer"), validate(createPaymentSchema), async (req, res, next) => {
  try {
    const url = await initPayment(req.body.bookingId, req.user);
    res.json({ success: true, url });
  } catch (error) {
    next(error);
  }
});

router.get("/my", authenticate, authorize("Customer"), async (req, res, next) => {
  try {
    res.json({ success: true, data: await listPayments({ customerId: req.user.id }) });
  } catch (error) {
    next(error);
  }
});

router.get("/manager", authenticate, authorize("Manager"), async (req, res, next) => {
  try {
    res.json({ success: true, data: await listPayments({ managerId: req.user.id }) });
  } catch (error) {
    next(error);
  }
});

export default router;