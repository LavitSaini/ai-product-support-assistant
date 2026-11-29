import "dotenv/config";
import connectDB from "../config/db.js";
import ManualPage from "../models/ManualPage.model.js";
import { createPageChunks } from "../utils/chunking.util.js";

const testChunking = async () => {
  await connectDB(process.env.MONGODB_URI);

  const page = await ManualPage.findOne({
    manualId: "6b05bd5ba187aa2f31aac53a",
    pageNumber: 23,
  });

  if (!page) {
    throw new Error("Page 4 was not found.");
  }

  // Use raw extracted text for now.
  const text = page.content;

  const chunks = createPageChunks(
    text,
    page.pageNumber
  );

  console.log("\nTotal chunks:", chunks.length);

  chunks.forEach((chunk, index) => {
    console.log(`\n========== CHUNK ${index + 1} ==========`);

    console.log("Page:", chunk.pageNumber);
    console.log("Characters:", chunk.characterCount);
    console.log(chunk.content);
  });
};

testChunking().catch((error) => {
  console.error("Chunking test failed:", error);
  process.exitCode = 1;
});