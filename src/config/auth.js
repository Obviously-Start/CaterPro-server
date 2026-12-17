
import dotenv from "dotenv";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

import { getDB, getMongoClient } from "./db.js";

dotenv.config();

export const createAuth = () => {
  const authSecret = process.env.BETTER_AUTH_SECRET;
  const authBaseURL = process.env.BETTER_AUTH_URL;
  const clientURL = process.env.CLIENT_URL || "http://localhost:3000";

  if (!authSecret || authSecret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters.");
  }

  if (!authBaseURL) {
    throw new Error("BETTER_AUTH_URL is missing in .env");
  }

  return betterAuth({
    appName: "CaterPro",
    baseURL: authBaseURL,
    secret: authSecret,

    trustedOrigins: [clientURL],

    database: mongodbAdapter(getDB(), {
      client: getMongoClient(),
    }),

    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },

    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "Customer",
          input: false,
        },
      },
    },

    plugins: [
      jwt({
        jwt: {
          definePayload: ({ user }) => ({
            id: user.id,
            email: user.email,
            role: user.role,
          }),
        },
      }),
    ],
  });
};
