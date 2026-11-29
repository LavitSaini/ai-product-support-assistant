import "dotenv/config";
import qdrantClient from "../config/qdrant.js";

const COLLECTION_NAME =
  process.env.QDRANT_COLLECTION || "product_manual_chunks";

const createIndexes = async () => {
  console.log("Creating Qdrant payload index...");

  await qdrantClient.createPayloadIndex(COLLECTION_NAME, {
    field_name: "manualId",
    field_schema: "keyword",
    wait: true,
  });

  console.log("Payload index created successfully!");
};

createIndexes().catch((error) => {
  console.error("Index creation failed:", error);
  process.exitCode = 1;
});
