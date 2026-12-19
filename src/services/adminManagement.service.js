
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";

const createError = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Get all bookings for Admin
export const getAdminBookings = async ({
  search = "",
  status = "",
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");

    filter.$or = [
      { eventType: regex },
      { eventLocation: regex },
      { customerId: regex },
      { managerId: regex },
      { "packageSnapshot.name": regex },
    ];
  }

  const collection = getDB().collection("bookings");
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    collection.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  return {
    bookings,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      limit,
    },
  };
};

// Get one booking's details
export const getAdminBookingById = async (id) => {
  if (!ObjectId.isValid(id)) {
    throw createError("Invalid booking ID.");
  }

  const booking = await getDB().collection("bookings").findOne({
    _id: new ObjectId(id),
  });

  if (!booking) {
    throw createError("Booking not found.", 404);
  }

  return booking;
};

// Get all payment transactions for Admin
export const getAdminTransactions = async ({
  search = "",
  status = "",
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");

    filter.$or = [
      { transactionId: regex },
      { stripeSessionId: regex },
      { customerId: regex },
      { bookingId: regex },
    ];
  }

  const collection = getDB().collection("payments");
  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    collection.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    collection.countDocuments(filter),
  ]);

  return {
    transactions,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
      limit,
    },
  };
};
