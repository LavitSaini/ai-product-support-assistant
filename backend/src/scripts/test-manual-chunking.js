import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import { generateAndSaveManualChunks } from "../utils/manual-chunking.util.js";

const MANUAL_ID = "6b05bd5ba187aa2f31aac53a";

const test = async () => {
  await connectDB(process.env.MONGODB_URI);

  const result = await generateAndSaveManualChunks(MANUAL_ID);

  console.log("\n========== CHUNKING SUMMARY ==========");
  console.log(result);
};

test()
  .catch((error) => {
    console.error("Manual chunking test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });