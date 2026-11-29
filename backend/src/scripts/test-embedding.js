import "dotenv/config";

import connectDB from "../config/db.js";
import ManualChunk from "../models/ManualChunk.model.js";
import { generateEmbedding } from "../utils/embedding.util.js";

const testEmbedding = async () => {
  await connectDB(process.env.MONGODB_URI);

  // Fetch one existing chunk.
  const chunk = await ManualChunk.findOne({
    manualId: "6b05bd5ba187aa2f31aac53a",
  }).sort({ chunkIndex: 1 });

  if (!chunk) {
    throw new Error("No manual chunk found.");
  }

  console.log("Chunk Index:", chunk.chunkIndex);
  console.log("Source Page:", chunk.pageNumbers);
  console.log("Content:", chunk.content);

  console.log("\nGenerating embedding...");

  const embedding = await generateEmbedding(
    chunk.content,
    "RETRIEVAL_DOCUMENT",
  );

  console.log("\nEmbedding generated successfully!");
  console.log("Vector dimensions:", embedding.length);
  console.log("First 10 values:", embedding.slice(0, 10));

  console.log("\nEmbedding test completed.");
};

testEmbedding()
  .catch((error) => {
    console.error("Embedding test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  });
