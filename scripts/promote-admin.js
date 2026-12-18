
import dotenv from "dotenv";
import { connectDB, getDB } from "../src/config/db.js";

dotenv.config();

const promoteAdmin = async () => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (!adminEmail) {
      throw new Error("ADMIN_EMAIL is missing in .env");
    }

    await connectDB();

    const db = getDB();

    const result = await db.collection("user").updateOne(
      { email: adminEmail },
      {
        $set: {
          role: "Admin",
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      console.log("No user found with this email.");
      console.log("Register this email first, then run the script again.");
      return;
    }

    console.log("Admin role assigned successfully.");
    console.log(`Admin email: ${adminEmail}`);
  } catch (error) {
    console.error("Admin promotion failed:", error.message);
    process.exitCode = 1;
  }
};

promoteAdmin();
