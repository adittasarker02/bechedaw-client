import { MongoClient } from "mongodb";

// One shared client, reused across hot reloads and serverless invocations.
const globalForMongo = globalThis;

export const mongoClient =
  globalForMongo.__bechedawMongo ??
  (globalForMongo.__bechedawMongo = new MongoClient(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017"));

export const db = mongoClient.db(process.env.MONGODB_DB || "bechedaw");
