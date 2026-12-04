
import { createHash } from "node:crypto";

import ManualChunk from "../models/ManualChunk.model.js";
import { generateEmbedding } from "./embedding.util.js";
import qdrantClient from "../config/qdrant.js";

const COLLECTION_NAME =
  process.env.QDRANT_COLLECTION || "product_manual_chunks";

const BATCH_SIZE = 10;
const DELAY_MS = 300;

// Generate a deterministic UUID for each MongoDB chunk.
const generatePointId = (chunk) => {
  const hash = createHash("sha256")
    .update(`${chunk.manualId}:${chunk.chunkIndex}`)
    .digest();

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

const generateEmbeddingWithRetry = async (
  content,
  maxAttempts = 3
) => {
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

      if (attempt === maxAttempts) {
        throw error;
      }

      await delay(1000 * 2 ** (attempt - 1));
    }
  }
};

export const uploadManualChunksToQdrant = async (
  manualId,
  onProgress = async () => {}
) => {
  if (!manualId) {
    throw new Error("Manual ID is required.");
  }

  const chunks = await ManualChunk.find({
    manualId,
  })
    .sort({ chunkIndex: 1 })
    .lean();

  if (chunks.length === 0) {
    throw new Error("No manual chunks found in MongoDB.");
  }

  const totalChunks = chunks.length;

  console.log("Total chunks found:", totalChunks);
  console.log("Generating embeddings and uploading to Qdrant...\n");

  let uploadedCount = 0;
  let embeddedCount = 0;

  // 1. Generate embeddings and upload in batches.
  for (let i = 0; i < totalChunks; i += BATCH_SIZE) {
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

      embeddedCount++;

      // Embedding stage: 75% to 85%.
      const embeddingPercentage =
        75 + Math.floor((embeddedCount / totalChunks) * 10);

      await onProgress({
        percentage: embeddingPercentage,
        stage: "embedding",
        message: `Generated embeddings for ${embeddedCount}/${totalChunks} chunks.`,
      });

      await delay(DELAY_MS);
    }

    // Upload this batch to Qdrant.
    await qdrantClient.upsert(COLLECTION_NAME, {
      points,
      wait: true,
    });

    uploadedCount += points.length;

    console.log(
      `Uploaded ${uploadedCount}/${totalChunks} chunks.`
    );

    // Qdrant upload stage: 85% to 95%.
    const uploadPercentage =
      85 + Math.floor((uploadedCount / totalChunks) * 10);

    await onProgress({
      percentage: uploadPercentage,
      stage: "vectorizing",
      message: `Uploaded ${uploadedCount}/${totalChunks} vectors to Qdrant.`,
    });
  }

  // 2. Remove outdated vectors after all current vectors
  // have been uploaded successfully.
  const maxChunkIndex = Math.max(
    ...chunks.map((chunk) => chunk.chunkIndex)
  );

  await qdrantClient.delete(COLLECTION_NAME, {
    filter: {
      must: [
        {
          key: "manualId",
          match: { value: manualId.toString() },
        },
        {
          key: "chunkIndex",
          range: { gt: maxChunkIndex },
        },
      ],
    },
    wait: true,
  });

  console.log("Outdated Qdrant vectors cleanup completed.");

  await onProgress({
    percentage: 95,
    stage: "vectorization_completed",
    message: `All ${uploadedCount} vectors uploaded. Outdated vectors cleaned up.`,
  });

  return {
    manualId: manualId.toString(),
    totalChunks,
    uploadedCount,
    message: "Manual embeddings uploaded to Qdrant successfully.",
  };
};
