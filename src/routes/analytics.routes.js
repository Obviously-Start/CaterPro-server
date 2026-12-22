import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { getDB } from "../config/db.js";

const router = Router();

router.get("/", authenticate, authorize("Admin", "Manager"), async (req, res, next) => {
  try {
    const match = req.user.role === "Manager" ? { managerId: req.user.id } : {};
    const bookings = getDB().collection("bookings");
    const run = (stages) => bookings.aggregate([{ $match: match }, ...stages]).toArray();

    const [statuses, popular, awaiting, perManager, monthly] = await Promise.all([
      run([{ $group: { _id: "$status", value: { $sum: 1 } } }]),
      run([{ $group: { _id: "$packageSnapshot.name", value: { $sum: 1 } } }, { $sort: { value: -1 } }, { $limit: 5 }]),
      run([{ $match: { status: "Completed", paymentStatus: { $ne: "Paid" } } }, { $group: { _id: "Awaiting payment", value: { $sum: 1 } } }]),
      run([{ $group: { _id: "$managerId", value: { $sum: 1 } } }]),
      getDB().collection("payments").aggregate([
        { $match: { ...match, status: "Paid" } },
        { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } }, value: { $sum: "$amount" } } },
        { $sort: { _id: 1 } },
      ]).toArray(),
    ]);

    res.json({ success: true, data: { statuses, monthly, popular, awaiting, perManager } });
  } catch (error) {
    next(error);
  }
});

export default router;