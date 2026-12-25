
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { getDB } from "../config/db.js";
import { userFilter } from "../utils/userFilter.js";
import { updateUserStatusSchema } from "../validators/user.validator.js";
import {
  getAllUsersController,
  updateUserStatusController,
} from "../controllers/user.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("Admin"));

router.get("/", getAllUsersController);

router.patch(
  "/:id/status",
  validate(updateUserStatusSchema),
  updateUserStatusController
);

// Admin-only role management
router.patch("/:id/role", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body || {};

    // Admin cannot be assigned through this endpoint.
    const allowedRoles = ["Customer", "Manager"];

    if (!id || !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Only Customer and Manager roles are allowed.",
      });
    }

    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role.",
      });
    }

    const users = getDB().collection("user");
    const filter = userFilter(id);

    const targetUser = await users.findOne(filter);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (targetUser.role === "Admin") {
      return res.status(403).json({
        success: false,
        message: "Admin role cannot be changed.",
      });
    }

    if (targetUser.role === role) {
      return res.status(200).json({
        success: true,
        message: `User already has ${role} role.`,
        data: {
          id,
          role,
        },
      });
    }

    const result = await users.updateOne(
      {
        ...filter,
        role: targetUser.role,
      },
      {
        $set: {
          role,
          updatedAt: new Date(),
        },
      }
    );

    if (!result.modifiedCount) {
      return res.status(409).json({
        success: false,
        message: "User role could not be updated. Please refresh.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `User role updated to ${role}.`,
      data: {
        id,
        role,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
