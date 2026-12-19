import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { ObjectId } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { db } from "./mongo";

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET } }
    : undefined;

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  trustedOrigins: [process.env.BETTER_AUTH_URL].filter(Boolean),
  emailAndPassword: { enabled: true, minPasswordLength: 6, autoSignIn: true },
  socialProviders: google,
  user: {
    modelName: "users",
    fields: { image: "profileImage" },
    additionalFields: {
      // Only "wantsToSell" can be sent by the browser. Role fields are set by the hook below.
      wantsToSell: { type: "boolean", required: false, defaultValue: false, input: true },
      businessName: { type: "string", required: false, input: true },
      role: { type: "string", required: false, defaultValue: "user", input: false },
      sellerStatus: { type: "string", required: false, input: false },
      phone: { type: "string", required: false, input: true },
      address: { type: "string", required: false, input: true },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        // Decide the role on the server so the browser can never choose "admin".
        before: async (user) => {
          const seller = user.wantsToSell === true;
          const { wantsToSell, ...rest } = user;
          return {
            data: { ...rest, role: seller ? "seller" : "user", sellerStatus: seller ? "pending" : undefined, isBanned: false },
          };
        },
        // A seller who registers gets an application for the admin to review.
        after: async (user) => {
          if (user.role !== "seller") return;
          await db.collection("sellerApplications").insertOne({
            userId: new ObjectId(user.id),
            businessName: user.businessName || user.name,
            businessDescription: "Applied during registration",
            nidOrDocument: "",
            status: "pending",
            reviewedBy: null,
            reviewedAt: null,
            createdAt: new Date(),
          });
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await db.collection("users").findOne({ _id: new ObjectId(String(session.userId)) });
          if (user?.isBanned) throw new APIError("FORBIDDEN", { message: "Your account has been banned" });
        },
      },
    },
  },
  plugins: [jwt({ jwt: { expirationTime: "15m" } })],
});
