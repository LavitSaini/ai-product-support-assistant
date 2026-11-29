import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import { uploadManualChunksToQdrant } from "../utils/manual-vectorization.util.js";

const MANUAL_ID = "6b05bd5ba187aa2f31aac53a";

const test = async () => {
  await connectDB(process.env.MONGODB_URI);

  const result = await uploadManualChunksToQdrant(MANUAL_ID);

  console.log("\n========== VECTORIZATION SUMMARY ==========");
  console.log(result);

  const collectionInfo = await (
    await import("../config/qdrant.js")
  ).default.getCollection(
    process.env.QDRANT_COLLECTION || "product_manual_chunks"
  );

  console.log("Total points in Qdrant collection:", collectionInfo.points_count);
};

test()
  .catch((error) => {
    console.error("Vectorization test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });