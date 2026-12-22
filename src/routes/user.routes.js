import { Router } from "express";
import { ObjectId } from "mongodb";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { getDB } from "../config/db.js";
import { updateUserStatusSchema } from "../validators/user.validator.js";
import { getAllUsersController, updateUserStatusController } from "../controllers/user.controller.js";

const router = Router();

router.use(authenticate);
router.use(authorize("Admin"));

router.get("/", getAllUsersController);
router.patch("/:id/status", validate(updateUserStatusSchema), updateUserStatusController);

router.patch("/:id/role", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body || {};
    if (!ObjectId.isValid(id) || !["Customer", "Manager", "Admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid user or role." });
    }
    if (id === req.user.id) {
      return res.status(400).json({ success: false, message: "You cannot change your own role." });
    }
    const result = await getDB()
      .collection("user")
      .updateOne({ _id: new ObjectId(id) }, { $set: { role, updatedAt: new Date() } });
    if (!result.matchedCount) return res.status(404).json({ success: false, message: "User not found." });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;