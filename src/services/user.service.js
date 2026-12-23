import { getDB } from "../config/db.js";
import { userFilter } from "../utils/userFilter.js";

const getUsers = () => getDB().collection("user");

export const getAllUsers = async ({
  search = "",
  role = "",
  status = "",
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (role) {
    filter.role = role;
  }

  if (status === "active") {
    filter.isActive = { $ne: false };
  }

  if (status === "inactive") {
    filter.isActive = false;
  }

  if (search.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, totalUsers] = await Promise.all([
    getUsers()
      .find(filter)
      .project({
        _id: 1,
        name: 1,
        email: 1,
        image: 1,
        role: 1,
        isActive: 1,
        emailVerified: 1,
        createdAt: 1,
        managerProfile: 1,
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),

    getUsers().countDocuments(filter),
  ]);

  return {
    users: users.map((user) => ({
      ...user,
      id: String(user._id),
      isActive: user.isActive !== false,
    })),
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(totalUsers / limit),
      totalUsers,
      limit,
    },
  };
};

export const updateUserStatus = async (targetUserId, adminId, isActive) => {
  if (targetUserId === adminId) {
    const error = new Error(
      "You cannot deactivate or change your own account status."
    );
    error.status = 400;
    throw error;
  }

  const user = await getUsers().findOne(userFilter(targetUserId));

  if (!user) {
    const error = new Error("User not found.");
    error.status = 404;
    throw error;
  }

  if (user.role === "Admin") {
    const error = new Error(
      "Admin accounts cannot be changed through this endpoint."
    );
    error.status = 403;
    throw error;
  }

  await getUsers().updateOne(userFilter(targetUserId), {
    $set: {
      isActive,
      updatedAt: new Date(),
    },
  });

  return {
    id: targetUserId,
    isActive,
  };
};