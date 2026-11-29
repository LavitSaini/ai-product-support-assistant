import "dotenv/config";
import {
  createManualChunksCollection,
  getManualChunksCollectionInfo,
} from "../utils/qdrant-collection.util.js";

const testQdrant = async () => {
  console.log("Connecting to Qdrant...");

  // Create collection if it doesn't exist.
  await createManualChunksCollection();

  // Retrieve collection information.
  const info = await getManualChunksCollectionInfo();

  console.log("\nQdrant connection successful!");
  console.log("Collection name:", process.env.QDRANT_COLLECTION);
  console.log("Collection status:", info.status);
  console.log("Vector configuration:", info.config.params.vectors);
  console.log("Existing points:", info.points_count);
};

testQdrant().catch((error) => {
  console.error("Qdrant test failed:", error);
  process.exitCode = 1;
});
