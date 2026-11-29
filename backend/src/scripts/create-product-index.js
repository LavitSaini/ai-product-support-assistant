
import "dotenv/config";
import qdrantClient from "../config/qdrant.js";

const COLLECTION_NAME =
  process.env.QDRANT_COLLECTION || "product_manual_chunks";

const createIndex = async () => {
  await qdrantClient.createPayloadIndex(
    COLLECTION_NAME,
    {
      field_name: "productId",
      field_schema: "keyword",
      wait: true,
    }
  );

  console.log("productId payload index created successfully.");

  const info = await qdrantClient.getCollection(COLLECTION_NAME);

  console.log(
    "Payload indexes:",
    info.payload_schema
  );
};

createIndex().catch((error) => {
  console.error("Index creation failed:", error);
  process.exitCode = 1;
});
