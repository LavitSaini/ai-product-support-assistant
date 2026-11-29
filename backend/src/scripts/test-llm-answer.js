import "dotenv/config";
import { semanticSearch } from "../utils/semantic-search.util.js";
import { generateSupportAnswer } from "../utils/llm.util.js";

const MANUAL_ID = "6b05bd5ba187aa2f31aac53a";

const testLLMAnswer = async () => {
  const question = "How do I clean the detergent drawer?";

  console.log("User question:", question);

  // Step 1: Retrieve relevant manual chunks.
  console.log("\nSearching manual content...");

  const retrievedChunks = await semanticSearch({
    queryText: question,
    manualId: MANUAL_ID,
    limit: 5,
  });

  console.log("Retrieved chunks:", retrievedChunks.length);

  if (retrievedChunks.length === 0) {
    console.log("No relevant manual content found.");
    return;
  }

  // Step 2: Generate an answer using Gemini.
  console.log("\nGenerating AI answer...\n");

  const answer = await generateSupportAnswer({
    question,
    retrievedChunks,
  });

  console.log("========== AI GENERATED ANSWER ==========\n");
  console.log(answer);
  console.log("\n==========================================");
};

testLLMAnswer().catch((error) => {
  console.error("LLM test failed:", error);
  process.exitCode = 1;
});
