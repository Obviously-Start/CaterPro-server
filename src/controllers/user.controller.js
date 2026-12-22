
import * as userService from "../services/user.service.js";

export const getAllUsersController = async (
  req,
  res,
  next
) => {
  try {
    const {
      search = "",
      role = "",
      status = "",
      page = "1",
      limit = "10",
    } = req.query;

    const allowedRoles = [
      "Customer",
      "Manager",
      "Admin",
    ];

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    if (status && !["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid account status.",
      });
    }

    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (
      !Number.isInteger(parsedPage) ||
      parsedPage < 1 ||
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values.",
      });
    }

    const result = await userService.getAllUsers({
      search,
      role,
      status,
      page: parsedPage,
      limit: parsedLimit,
    });

    res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatusController = async (
  req,
  res,
  next
) => {
  try {
    const result = await userService.updateUserStatus(
      req.params.id,
      req.user.id,
      req.validatedData.isActive
    );

    res.status(200).json({
      success: true,
      message: result.isActive
        ? "User account activated successfully."
        : "User account deactivated successfully.",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
