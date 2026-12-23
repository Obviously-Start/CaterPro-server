import { jwtVerify, createRemoteJWKSet } from "jose";

import { getDB } from "../config/db.js";
import { userFilter } from "../utils/userFilter.js";

const authBaseURL = process.env.BETTER_AUTH_URL;

if (!authBaseURL) {
  throw new Error("BETTER_AUTH_URL is missing in .env");
}

const issuer = authBaseURL.replace(/\/+$/, "");

const JWKS = createRemoteJWKSet(new URL(`${issuer}/api/auth/jwks`));

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token is missing.",
      });
    }

    const { payload } = await jwtVerify(token, JWKS, {
      issuer,
      audience: issuer,
    });

    if (!payload.sub || !payload.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    // Always check the latest user data from MongoDB
    const user = await getDB()
      .collection("user")
      .findOne(userFilter(payload.id));

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found.",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated.",
      });
    }

    req.user = {
      id: payload.id,
      email: user.email,
      role: user.role || "Customer",
      name: user.name,
    };

    next();
  } catch (error) {
    console.error("Authentication failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired access token.",
    });
  }
};