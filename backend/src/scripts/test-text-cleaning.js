import "dotenv/config";
import connectDB from "../config/db.js";
import ManualPage from "../models/ManualPage.model.js";
import { cleanExtractedText } from "../utils/text-cleaning.util.js";

const testTextCleaning = async () => {
  await connectDB(process.env.MONGODB_URI);

  const page = await ManualPage.findOne({
    manualId: "6b05bd5ba187aa2f31aac53a",
    pageNumber: 1,
  });

  if (!page) {
    throw new Error("Manual page not found.");
  }

  const originalText = page.content;
  const cleanedText = cleanExtractedText(originalText);

  console.log("\n========== ORIGINAL TEXT ==========\n");
  console.log(originalText);

  console.log("\n========== CLEANED TEXT ==========\n");
  console.log(cleanedText);

  console.log("\n========== COMPARISON ==========\n");
  console.log("Original length:", originalText.length);
  console.log("Cleaned length:", cleanedText.length);
};

testTextCleaning().catch((error) => {
  console.error("Text cleaning test failed:", error);
  process.exitCode = 1;
});
