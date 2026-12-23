import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";

const getReviews = () => getDB().collection("reviews");

const createError = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Customer creates a review for a completed booking
export const createReview = async (data, customerId) => {
  const db = getDB();

  if (!ObjectId.isValid(data.bookingId)) {
    throw createError("Invalid booking ID.");
  }

  const booking = await db.collection("bookings").findOne({
    _id: new ObjectId(data.bookingId),
    customerId,
    status: "Completed",
  });

  if (!booking) {
    throw createError("Only your completed bookings can be reviewed.", 404);
  }

  const existingReview = await getReviews().findOne({
    bookingId: booking._id,
    customerId,
  });

  if (existingReview) {
    throw createError("You have already reviewed this booking.", 409);
  }

  const review = {
    bookingId: booking._id,
    packageId: booking.packageId,
    managerId: booking.managerId,
    customerId,
    rating: data.rating,
    comment: data.comment,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await getReviews().insertOne(review);

  // Recalculate package rating
  const ratingResult = await getReviews()
    .aggregate([
      { $match: { packageId: booking.packageId } },
      {
        $group: {
          _id: "$packageId",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ])
    .toArray();

  if (ratingResult.length > 0) {
    await db.collection("packages").updateOne(
      { _id: booking.packageId },
      {
        $set: {
          averageRating: Number(ratingResult[0].averageRating.toFixed(1)),
          totalReviews: ratingResult[0].totalReviews,
          updatedAt: new Date(),
        },
      }
    );
  }

  return {
    _id: result.insertedId,
    ...review,
  };
};

// Get reviews of a package
export const getPackageReviews = async (packageId) => {
  if (!ObjectId.isValid(packageId)) {
    throw createError("Invalid package ID.");
  }

  return getReviews()
    .aggregate([
      { $match: { packageId: new ObjectId(packageId) } },
      { $sort: { createdAt: -1 } },
      {
        $addFields: {
          customerObjectId: {
            $convert: {
              input: "$customerId",
              to: "objectId",
              onError: null,
              onNull: null,
            },
          },
        },
      },
      {
        $lookup: {
          from: "user",
          localField: "customerObjectId",
          foreignField: "_id",
          as: "customer",
        },
      },
      {
        $unwind: {
          path: "$customer",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          bookingId: 1,
          packageId: 1,
          rating: 1,
          comment: 1,
          createdAt: 1,
          customerName: { $ifNull: ["$customer.name", "Customer"] },
        },
      },
    ])
    .toArray();
};

// Get reviews written by a customer
export const getCustomerReviews = async (customerId) => {
  return getReviews().find({ customerId }).sort({ createdAt: -1 }).toArray();
};