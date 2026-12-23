
import dotenv from "dotenv";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

import { getDB, getMongoClient } from "./db.js";

dotenv.config();

export const createAuth = () => {
  const authSecret = process.env.BETTER_AUTH_SECRET;
  const authBaseURL = process.env.BETTER_AUTH_URL;

  const clientURL =
    process.env.CLIENT_URL || "https://caterpro.netlify.app";

  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!authSecret || authSecret.length < 32) {
    throw new Error(
      "BETTER_AUTH_SECRET must be at least 32 characters long."
    );
  }

  if (!authBaseURL) {
    throw new Error("BETTER_AUTH_URL is missing in environment variables.");
  }

  const trustedOrigins = [
    clientURL,
    "https://caterpro.netlify.app",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ];

  const socialProviders = {};

  if (googleClientId && googleClientSecret) {
    socialProviders.google = {
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    };
  }

  return betterAuth({
    appName: "CaterPro",
    baseURL: authBaseURL,
    secret: authSecret,

    trustedOrigins: [...new Set(trustedOrigins)],

    database: mongodbAdapter(getDB(), {
      client: getMongoClient(),
    }),

    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },

    socialProviders,

    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "Customer",
          input: false,
        },
        isActive: {
          type: "boolean",
          required: false,
          defaultValue: true,
          input: false,
        },
      },
    },

    advanced: {
      defaultCookieAttributes: {
        sameSite: "none",
        secure: true,
        httpOnly: true,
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
