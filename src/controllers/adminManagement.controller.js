
import * as adminManagementService from "../services/adminManagement.service.js";

const parsePagination = (query) => {
  const page = Number(query.page || 1);
  const limit = Number(query.limit || 10);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 100
  ) {
    return null;
  }

  return { page, limit };
};

export const getAdminBookingsController = async (
  req,
  res,
  next
) => {
  try {
    const pagination = parsePagination(req.query);

    const allowedStatuses = [
      "Pending",
      "Confirmed",
      "Rejected",
      "Cancelled",
      "Preparation",
      "In Progress",
      "Completed",
    ];

    const status = String(req.query.status || "");

    if (
      !pagination ||
      (status && !allowedStatuses.includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking filters or pagination values.",
      });
    }

    const result =
      await adminManagementService.getAdminBookings({
        search: String(req.query.search || ""),
        status,
        ...pagination,
      });

    res.status(200).json({
      success: true,
      data: result.bookings,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminBookingByIdController = async (
  req,
  res,
  next
) => {
  try {
    const booking =
      await adminManagementService.getAdminBookingById(
        req.params.id
      );

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdminTransactionsController = async (
  req,
  res,
  next
) => {
  try {
    const pagination = parsePagination(req.query);

    const allowedStatuses = [
      "Pending",
      "Paid",
      "Failed",
      "Refunded",
    ];

    const status = String(req.query.status || "");

    if (
      !pagination ||
      (status && !allowedStatuses.includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction filters or pagination values.",
      });
    }

    const result =
      await adminManagementService.getAdminTransactions({
        search: String(req.query.search || ""),
        status,
        ...pagination,
      });

    res.status(200).json({
      success: true,
      data: result.transactions,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
