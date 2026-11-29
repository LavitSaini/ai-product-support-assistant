
import ManualPage from "../models/ManualPage.model.js";
import ManualChunk from "../models/ManualChunk.model.js";

import { createPageChunks } from "./chunking.util.js";

export const generateAndSaveManualChunks = async (manualId) => {
  // 1. Fetch extracted pages.
  const pages = await ManualPage.find({ manualId })
    .sort({ pageNumber: 1 })
    .lean();

  if (pages.length === 0) {
    throw new Error("No extracted pages found for this manual.");
  }

  console.log(`Generating chunks from ${pages.length} pages...`);

  const operations = [];
  let chunkIndex = 0;

  // 2. Generate chunks page by page.
  for (const page of pages) {
    // Continue using raw extracted text.
    const chunks = createPageChunks(
      page.content,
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
            characterCount: chunk.characterCount,
          },
          upsert: true,
        },
      });
    }

    console.log(
      `Page ${page.pageNumber}: ${chunks.length} chunks generated`
    );
  }

  // 3. Save generated chunks.
  if (operations.length > 0) {
    const result = await ManualChunk.bulkWrite(
      operations,
      { ordered: true }
    );

    console.log("MongoDB chunk saving completed.");
    console.log("Inserted:", result.upsertedCount);
    console.log("Modified:", result.modifiedCount);
  }

  // 4. Remove outdated chunks.
  const deleteResult = await ManualChunk.deleteMany({
    manualId,
    chunkIndex: { $gt: chunkIndex },
  });

  console.log("Outdated chunks deleted:", deleteResult.deletedCount);

  console.log(`Total chunks generated: ${chunkIndex}`);

  return {
    totalPages: pages.length,
    totalChunks: chunkIndex,
  };
};
