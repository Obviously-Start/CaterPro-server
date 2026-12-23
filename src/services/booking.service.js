
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";

const collectionName = "bookings";

const getCollection = () => getDB().collection(collectionName);

const createError = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

export const createBooking = async (data, customerId) => {
  const db = getDB();

  if (!ObjectId.isValid(data.packageId)) {
    throw createError("Invalid package ID.");
  }

  const packageData = await db.collection("packages").findOne({
    _id: new ObjectId(data.packageId),
    isActive: true,
  });

  if (!packageData) {
    throw createError("Package not found or unavailable.", 404);
  }

  if (
    data.guestCount < packageData.minGuests ||
    data.guestCount > packageData.maxGuests
  ) {
    throw createError(
      `Guest count must be between ${packageData.minGuests} and ${packageData.maxGuests}.`
    );
  }

  const eventDate = new Date(data.eventDate);

  if (
    Number.isNaN(eventDate.getTime()) ||
    eventDate <= new Date()
  ) {
    throw createError("Event date must be in the future.");
  }

  // Always calculate the final amount on the backend.
  const totalAmount =
    Number(packageData.pricePerPerson) * Number(data.guestCount);

  const booking = {
    customerId,
    managerId: packageData.managerId,
    packageId: packageData._id,

    // Preserve package information for historical bookings.
    packageSnapshot: {
      name: packageData.name,
      description: packageData.description,
      pricePerPerson: packageData.pricePerPerson,
      categoryId: packageData.categoryId,
      menuItems: packageData.menuItems,
      images: packageData.images,
    },

    eventType: data.eventType,
    eventDate,
    eventLocation: data.eventLocation,
    guestCount: data.guestCount,
    specialRequests: data.specialRequests || "",

    totalAmount,

    status: "Pending",
    paymentStatus: "Pending",

    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await getCollection().insertOne(booking);

  return {
    _id: result.insertedId,
    ...booking,
  };
};

export const getCustomerBookings = async (customerId) => {
  return getCollection()
    .find({ customerId })
    .sort({ createdAt: -1 })
    .toArray();
};

export const getManagerBookings = async (managerId) => {
  return getCollection()
    .find({ managerId })
    .sort({ createdAt: -1 })
    .toArray();
};

export const cancelBooking = async (id, customerId) => {
  if (!ObjectId.isValid(id)) return null;

  const result = await getCollection().updateOne(
    {
      _id: new ObjectId(id),
      customerId,
      status: "Pending",
    },
    {
      $set: {
        status: "Cancelled",
        updatedAt: new Date(),
      },
    }
  );

  return result.modifiedCount > 0;
};

export const decideBooking = async (
  id,
  managerId,
  decision
) => {
  if (!ObjectId.isValid(id)) return null;

  const status =
    decision === "Accepted" ? "Confirmed" : "Rejected";

  const result = await getCollection().updateOne(
    {
      _id: new ObjectId(id),
      managerId,
      status: "Pending",
    },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    }
  );

  return result.modifiedCount > 0;
};

export const updateBookingStatus = async (
  id,
  managerId,
  newStatus
) => {
  if (!ObjectId.isValid(id)) return null;

  const allowedTransitions = {
    Confirmed: ["Preparation"],
    Preparation: ["In Progress"],
    "In Progress": ["Completed"],
  };

  const booking = await getCollection().findOne({
    _id: new ObjectId(id),
    managerId,
  });

  if (!booking) return null;

  const allowedNextStatuses =
    allowedTransitions[booking.status] || [];

  if (!allowedNextStatuses.includes(newStatus)) {
    throw createError(
      `Cannot change booking status from ${booking.status} to ${newStatus}.`
    );
  }

  const result = await getCollection().updateOne(
    {
      _id: new ObjectId(id),
      managerId,
      status: booking.status,
    },
    {
      $set: {
        status: newStatus,
        updatedAt: new Date(),
      },
    }
  );

  return result.modifiedCount > 0;
};
