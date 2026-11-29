import "dotenv/config";
import mongoose from "mongoose";
import { createHash } from "node:crypto";

import connectDB from "../config/db.js";
import ManualChunk from "../models/ManualChunk.model.js";
import { generateEmbedding } from "../utils/embedding.util.js";
import qdrantClient from "../config/qdrant.js";

const MANUAL_ID = "6b05bd5ba187aa2f31aac53a";

const COLLECTION_NAME =
  process.env.QDRANT_COLLECTION || "product_manual_chunks";

const BATCH_SIZE = 10;
const DELAY_MS = 300;

// Generate a deterministic UUID for each MongoDB chunk.
const generatePointId = (chunk) => {
  const hash = createHash("sha256")
    .update(`${chunk.manualId}:${chunk.chunkIndex}`)
    .digest();

  // Set UUID version 5 and RFC 4122 variant bits.
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;

  const hex = hash.subarray(0, 16).toString("hex");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
};

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const generateEmbeddingWithRetry = async (content, maxAttempts = 3) => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await generateEmbedding(
        content,
        "RETRIEVAL_DOCUMENT"
      );
    } catch (error) {
      console.error(
        `Embedding attempt ${attempt} failed:`,
        error.message
      );

      if (attempt === maxAttempts) throw error;

      await delay(1000 * 2 ** (attempt - 1));
    }
  }
};

const uploadChunks = async () => {
  await connectDB(process.env.MONGODB_URI);

  const chunks = await ManualChunk.find({
    manualId: MANUAL_ID,
  }).sort({ chunkIndex: 1 });

  if (chunks.length === 0) {
    throw new Error("No manual chunks found in MongoDB.");
  }

  console.log("Total chunks found:", chunks.length);
  console.log("Generating embeddings and uploading to Qdrant...\n");

  let uploadedCount = 0;

  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const batch = chunks.slice(i, i + BATCH_SIZE);
    const points = [];

    for (const chunk of batch) {
      console.log(
        `Generating embedding for chunk ${chunk.chunkIndex}...`
      );

      const vector = await generateEmbeddingWithRetry(
        chunk.content
      );

      points.push({
        id: generatePointId(chunk),
        vector,
        payload: {
          chunkId: chunk._id.toString(),
          manualId: chunk.manualId.toString(),
          productId: chunk.productId.toString(),
          chunkIndex: chunk.chunkIndex,
          pageNumbers: chunk.pageNumbers,
          content: chunk.content,
        },
      });

      await delay(DELAY_MS);
    }

    await qdrantClient.upsert(COLLECTION_NAME, {
      points,
      wait: true,
    });

    uploadedCount += points.length;

    console.log(
      `Uploaded ${uploadedCount}/${chunks.length} chunks.\n`
    );
  }

  const collectionInfo = await qdrantClient.getCollection(
    COLLECTION_NAME
  );

  console.log("\n========== UPLOAD SUMMARY ==========");
  console.log("MongoDB chunks:", chunks.length);
  console.log("Uploaded chunks:", uploadedCount);
  console.log("Qdrant points:", collectionInfo.points_count);
  console.log("Upload completed successfully!");
};

uploadChunks()
  .catch((error) => {
    console.error("\nUpload failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
