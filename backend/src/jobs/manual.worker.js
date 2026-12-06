import "dotenv/config";
import { Worker } from "bullmq";

import redisConnection from "../config/redis.js";
import connectDB from "../config/db.js";

import Manual from "../models/Manual.model.js";
import ManualPage from "../models/ManualPage.model.js";

import { downloadPdf } from "../utils/download.util.js";
import { extractPdfPages } from "../utils/pdf.util.js";

import { extractTablesFromPage } from "../utils/table-extraction.util.js";
import { generateAndSaveManualChunks } from "../utils/manual-chunking.util.js";
import { uploadManualChunksToQdrant } from "../utils/manual-vectorization.util.js";

const QUEUE_NAME = "manual-processing";

// Update BullMQ progress with structured information.
const reportProgress = async (job, percentage, stage, message) => {
  await job.updateProgress({
    percentage,
    stage,
    message,
  });

  console.log(`[${percentage}%] ${stage}: ${message}`);
};

const processManual = async (job) => {
  const { manualId } = job.data;

  console.log(`Starting manual processing: ${manualId}`);

  const manual = await Manual.findById(manualId);

  if (!manual) {
    throw new Error(`Manual not found: ${manualId}`);
  }

  try {
    // 1. Initialize processing.
    await Manual.findByIdAndUpdate(manualId, {
      status: "processing",
      processingError: null,
    });

    await reportProgress(job, 5, "starting", "Starting manual processing...");

    // 2. Download PDF.
    console.log("Downloading PDF from Cloudinary...");

    await reportProgress(
      job,
      10,
      "downloading",
      "Downloading PDF from Cloudinary...",
    );

    const pdfBuffer = await downloadPdf(manual.fileUrl);

    console.log(`PDF downloaded: ${pdfBuffer.length} bytes`);

    await reportProgress(job, 20, "downloaded", "PDF downloaded successfully.");

    // 3. Extract PDF pages.
    console.log("Extracting PDF pages...");

    const extractionResult = await extractPdfPages(pdfBuffer);

    const { totalPages, pages } = extractionResult;

    if (!totalPages || pages.length !== totalPages) {
      throw new Error("PDF page extraction returned incomplete results.");
    }

    console.log(`Total pages extracted: ${totalPages}`);

    await reportProgress(
      job,
      30,
      "extracted",
      `${totalPages} PDF pages extracted successfully.`,
    );

    // 4. Reconstruct tables and prepare MongoDB operations.
    console.log("Reconstructing tables from PDF pages...");

    const operations = [];

    for (let index = 0; index < pages.length; index++) {
      const page = pages[index];

      const tables = extractTablesFromPage({
        pageNumber: page.pageNumber,
        pageWidth: page.pageWidth,
        pageHeight: page.pageHeight,
        items: page.items,
      });

      console.log(
        `Page ${page.pageNumber}: ${tables.length} table(s) detected.`,
      );

      operations.push({
        updateOne: {
          filter: {
            manualId: manual._id,
            pageNumber: page.pageNumber,
          },
          update: {
            $set: {
              productId: manual.productId,
              content: page.content,
              layoutItems: page.items,
              pageWidth: page.pageWidth,
              pageHeight: page.pageHeight,
              tables,
            },
          },
          upsert: true,
        },
      });

      // Report table reconstruction progress from 35% to 50%.
      const percentage = 35 + Math.round(((index + 1) / pages.length) * 15);

      await reportProgress(
        job,
        percentage,
        "reconstructing",
        `Reconstructing tables: ${index + 1}/${totalPages} pages`,
      );
    }

    // 5. Save extracted pages.
    console.log("Saving pages and reconstructed tables to MongoDB...");

    if (operations.length > 0) {
      await ManualPage.bulkWrite(operations);
    }

    await ManualPage.deleteMany({
      manualId: manual._id,
      pageNumber: { $gt: totalPages },
    });

    await reportProgress(
      job,
      55,
      "pages_saved",
      `${totalPages} pages saved successfully.`,
    );

    // 6. Generate and save chunks.
    console.log("Generating manual chunks...");

    await reportProgress(job, 60, "chunking", "Generating manual chunks...");

    const chunkingResult = await generateAndSaveManualChunks(manual._id);

    console.log("Chunk generation completed:", chunkingResult);

    await reportProgress(
      job,
      70,
      "chunking_completed",
      `${chunkingResult.totalChunks} manual chunks generated.`,
    );

    // 7. Generate embeddings and upload vectors to Qdrant.
    console.log("Starting Qdrant vectorization...");

    await reportProgress(
      job,
      75,
      "embedding",
      "Generating embeddings and preparing vectors...",
    );

    const vectorizationResult = await uploadManualChunksToQdrant(
      manual._id,
      async ({ percentage, stage, message }) => {
        await reportProgress(job, percentage, stage, message);
      },
    );

    console.log("Vectorization completed:", vectorizationResult);

    await reportProgress(
      job,
      95,
      "vectorizing",
      `${vectorizationResult.uploadedCount} vectors uploaded to Qdrant.`,
    );

    // 8. Mark manual as completed.
    await Manual.findByIdAndUpdate(manualId, {
      status: "completed",
      pageCount: totalPages,
      processedAt: new Date(),
      processingError: null,
    });

    await reportProgress(
      job,
      100,
      "completed",
      "Manual processing completed successfully.",
    );

    console.log(`Manual processing completed: ${manual.title}`);

    return {
      manualId: manual._id.toString(),
      totalPages,
      totalChunks: chunkingResult.totalChunks,
      uploadedVectors: vectorizationResult.uploadedCount,
      message:
        "PDF processed, chunks generated, and vectors uploaded successfully.",
    };
  } catch (error) {
    console.error("Manual processing failed:", error.message);

    const maxAttempts = Number(job.opts.attempts || 1);
    const isFinalAttempt = job.attemptsMade + 1 >= maxAttempts;

    await Manual.findByIdAndUpdate(manualId, {
      status: isFinalAttempt ? "failed" : "processing",
      processingError: error.message,
    });

    await reportProgress(
      job,
      0,
      isFinalAttempt ? "failed" : "retrying",
      isFinalAttempt
        ? `Processing failed: ${error.message}`
        : `Processing failed. Retrying: ${error.message}`,
    );

    throw error;
  }
};

let worker;

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down manual worker...`);

  try {
    if (worker) {
      await worker.close();
      console.log("BullMQ worker closed successfully.");
    }

    await redisConnection.quit();
    console.log("Redis connection closed.");

    await mongoose.disconnect();
    console.log("MongoDB connection closed.");

    process.exit(0);
  } catch (error) {
    console.error("Worker shutdown failed:", error);
    process.exit(1);
  }
};

const startWorker = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI environment variable is missing.");
  }

  await connectDB(process.env.MONGODB_URI);

  worker = new Worker(QUEUE_NAME, processManual, {
    connection: redisConnection,
    concurrency: 1,
  });

  worker.on("completed", (job, result) => {
    console.log(`Job ${job.id} completed.`);
    console.log(result);
  });

  worker.on("failed", (job, error) => {
    console.error(`Job ${job?.id} failed:`, error.message);
  });

  worker.on("error", (error) => {
    console.error("Worker error:", error.message);
  });

  console.log("Manual processing worker is running.");

  return worker;
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startWorker().catch(async (error) => {
  console.error("Worker startup error:", error);

  try {
    await redisConnection.quit();
    await mongoose.disconnect();
  } catch (shutdownError) {
    console.error("Startup cleanup error:", shutdownError);
  }

  process.exit(1);
});