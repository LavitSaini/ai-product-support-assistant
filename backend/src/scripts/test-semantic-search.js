import "dotenv/config";
import { semanticSearch } from "../utils/semantic-search.util.js";

const PRODUCT_ID = "6b047e248f1de09153509d89";

const testSemanticSearch = async () => {
  const question = "How do I clean the detergent drawer?";

  console.log("User question:", question);
  console.log("\nSearching relevant manual content...\n");

  const results = await semanticSearch({
    queryText: question,
    productId: PRODUCT_ID,
    limit: 5,
  });

  if (results.length === 0) {
    console.log("No relevant chunks found.");
    return;
  }

  console.log("========== SEARCH RESULTS ==========");

  results.forEach((result, index) => {
    console.log(`\nResult ${index + 1}`);
    console.log("Similarity score:", result.score);
    console.log("Chunk index:", result.chunkIndex);
    console.log("Page numbers:", result.pageNumbers);
    console.log("Content:\n", result.content);
    console.log("------------------------------------");
  });
};

testSemanticSearch().catch((error) => {
  console.error("Semantic search failed:", error);
  process.exitCode = 1;
});
