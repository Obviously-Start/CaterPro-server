
import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";

const applications = () =>
  getDB().collection("managerApplications");

const createError = (message, status = 400) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

// Customer submits manager application
export const submitManagerApplication = async (data, userId) => {
  const db = getDB();

  const user = await db.collection("user").findOne({
    id: userId,
  });

  if (!user) {
    throw createError("User account not found.", 404);
  }

  if (user.role !== "Customer") {
    throw createError(
      "Only customers can apply for manager access.",
      403
    );
  }

  const existingApplication = await applications().findOne({
    userId,
    status: "Pending",
  });

  if (existingApplication) {
    throw createError(
      "You already have a pending manager application.",
      409
    );
  }

  const application = {
    userId,
    applicantName: user.name,
    applicantEmail: user.email,
    businessName: data.businessName,
    phone: data.phone,
    businessAddress: data.businessAddress,
    description: data.description,
    status: "Pending",
    adminNote: "",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await applications().insertOne(application);

  return {
    _id: result.insertedId,
    ...application,
  };
};

// Admin views all manager applications
export const getManagerApplications = async (status) => {
  const filter = status ? { status } : {};

  return applications()
    .find(filter)
    .sort({ createdAt: -1 })
    .toArray();
};

// Admin approves or rejects an application
export const decideManagerApplication = async (
  applicationId,
  decision,
  adminNote,
  adminId
) => {
  if (!ObjectId.isValid(applicationId)) {
    throw createError("Invalid application ID.");
  }

  const db = getDB();

  const application = await applications().findOne({
    _id: new ObjectId(applicationId),
    status: "Pending",
  });

  if (!application) {
    throw createError(
      "Pending manager application not found.",
      404
    );
  }

  if (decision === "Approved") {
    const userUpdate = await db.collection("user").updateOne(
      {
        id: application.userId,
        role: "Customer",
      },
      {
        $set: {
          role: "Manager",
          managerProfile: {
            businessName: application.businessName,
            phone: application.phone,
            businessAddress: application.businessAddress,
            description: application.description,
          },
          updatedAt: new Date(),
        },
      }
    );

    if (userUpdate.modifiedCount !== 1) {
      throw createError(
        "Customer account could not be updated. Check the user's current role.",
        409
      );
    }
  }

  const result = await applications().updateOne(
    {
      _id: application._id,
      status: "Pending",
    },
    {
      $set: {
        status: decision,
        adminNote,
        reviewedBy: adminId,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      },
    }
  );

  if (result.modifiedCount !== 1) {
    throw createError(
      "Application was already processed.",
      409
    );
  }

  return {
    applicationId,
    status: decision,
  };
};
