
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { getDB } from "../config/db.js";

const router = Router();

router.get(
  "/",
  authenticate,
  authorize("Admin", "Manager"),
  async (req, res, next) => {
    try {
      const db = getDB();

      const isManager = req.user.role === "Manager";
      const match = isManager
        ? { managerId: req.user.id }
        : {};

      const bookings = db.collection("bookings");
      const payments = db.collection("payments");
      const packages = db.collection("packages");
      const users = db.collection("user");

      const bookingAggregation = (stages) =>
        bookings.aggregate([
          { $match: match },
          ...stages,
        ]).toArray();

      const paymentMatch = {
        ...match,
        status: "Paid",
      };

      const [
        statuses,
        popular,
        awaiting,
        perManager,
        monthly,
        totalBookings,
        completedEvents,
        pendingBookings,
        confirmedBookings,
        totalPackages,
        revenueResult,
        successfulTransactions,
      ] = await Promise.all([
        bookingAggregation([
          {
            $group: {
              _id: "$status",
              value: { $sum: 1 },
            },
          },
        ]),

        bookingAggregation([
          {
            $group: {
              _id: "$packageSnapshot.name",
              value: { $sum: 1 },
            },
          },
          { $sort: { value: -1 } },
          { $limit: 5 },
        ]),

        bookingAggregation([
          {
            $match: {
              status: "Completed",
              paymentStatus: { $ne: "Paid" },
            },
          },
          {
            $group: {
              _id: "Awaiting Payment",
              value: { $sum: 1 },
            },
          },
        ]),

        bookingAggregation([
          {
            $group: {
              _id: "$managerId",
              value: { $sum: 1 },
            },
          },
        ]),

        payments.aggregate([
          { $match: paymentMatch },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m",
                  date: "$paidAt",
                },
              },
              value: { $sum: "$amount" },
            },
          },
          { $sort: { _id: 1 } },
        ]).toArray(),

        bookings.countDocuments(match),

        bookings.countDocuments({
          ...match,
          status: "Completed",
        }),

        bookings.countDocuments({
          ...match,
          status: "Pending",
        }),

        bookings.countDocuments({
          ...match,
          status: {
            $in: ["Confirmed", "Preparation", "In Progress"],
          },
        }),

        packages.countDocuments({
          ...(isManager ? { managerId: req.user.id } : {}),
          isActive: true,
        }),

        payments.aggregate([
          { $match: paymentMatch },
          {
            $group: {
              _id: null,
              total: { $sum: "$amount" },
            },
          },
        ]).toArray(),

        payments.countDocuments({
          ...match,
          status: "Paid",
        }),
      ]);

      const totalRevenueReceived =
        revenueResult[0]?.total || 0;

      let overview;

      if (isManager) {
        overview = {
          totalPackages,
          totalBookingRequests: totalBookings,
          confirmedBookings,
          completedEvents,
          completedEventsAwaitingPayment:
            awaiting[0]?.value || 0,
          totalRevenueReceived,
          successfulTransactions,
          pendingBookings,
        };
      } else {
        const [
          totalCustomers,
          totalManagers,
        ] = await Promise.all([
          users.countDocuments({ role: "Customer" }),
          users.countDocuments({ role: "Manager" }),
        ]);

        overview = {
          totalCustomers,
          totalManagers,
          totalPackages,
          totalBookings,
          totalCompletedEvents: completedEvents,
          totalRevenueReceived,
        };
      }

      res.status(200).json({
        success: true,
        data: {
          overview,
          statuses,
          monthly,
          popular,
          awaiting,
          perManager,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
