
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import ManualPage from "../models/ManualPage.model.js";
import ManualChunk from "../models/ManualChunk.model.js";

import { createPageChunks } from "../utils/chunking.util.js";

const MANUAL_ID = "6b05bd5ba187aa2f31aac53a";

const saveManualChunks = async () => {
  await connectDB(process.env.MONGODB_URI);

  // 1. Fetch all extracted pages for this manual.
  const pages = await ManualPage.find({
    manualId: MANUAL_ID,
  }).sort({ pageNumber: 1 });

  if (pages.length === 0) {
    throw new Error("No extracted pages found for this manual.");
  }

  console.log("Total pages fetched:", pages.length);

  const operations = [];
  let chunkIndex = 0;
  let totalGeneratedChunks = 0;

  // 2. Generate chunks page by page.
  for (const page of pages) {
    // Use raw extracted text for now.
    const text = page.content;

    const chunks = createPageChunks(
      text,
      page.pageNumber
    );

    for (const chunk of chunks) {
      chunkIndex++;

      operations.push({
        replaceOne: {
          filter: {
            manualId: page.manualId,
            chunkIndex,
          },
          replacement: {
            manualId: page.manualId,
            productId: page.productId,
            pageNumbers: [page.pageNumber],
            chunkIndex,
            content: chunk.content,
            characterCount: chunk.content.length,
          },
          upsert: true,
        },
      });

      totalGeneratedChunks++;
    }

    console.log(
      `Page ${page.pageNumber}: ${chunks.length} chunks generated`
    );
  }

  // 3. Save chunks using bulk upserts.
  if (operations.length > 0) {
    const result = await ManualChunk.bulkWrite(
      operations,
      { ordered: true }
    );

    console.log("\nMongoDB bulk write completed.");
    console.log("Inserted:", result.upsertedCount);
    console.log("Updated:", result.modifiedCount);
  }

  // 4. Remove old chunks if the manual now has fewer chunks.
  const deleteResult = await ManualChunk.deleteMany({
    manualId: MANUAL_ID,
    chunkIndex: { $gt: chunkIndex },
  });

  console.log("Outdated chunks deleted:", deleteResult.deletedCount);

  console.log("\n========== SUMMARY ==========");
  console.log("Pages processed:", pages.length);
  console.log("Total chunks generated:", totalGeneratedChunks);
  console.log("Total chunks expected in MongoDB:", chunkIndex);

  console.log("\nManual chunks saved successfully!");
};

saveManualChunks()
  .catch((error) => {
    console.error("Chunk saving failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
