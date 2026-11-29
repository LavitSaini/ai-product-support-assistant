import "dotenv/config";
import qdrantClient from "../config/qdrant.js";

const COLLECTION_NAME =
  process.env.QDRANT_COLLECTION || "product_manual_chunks";

const VECTOR_SIZE = 768;

export const createManualChunksCollection = async () => {
  
  // Check whether the collection already exists.
  const collections = await qdrantClient.getCollections();

  const collectionExists = collections.collections.some(
    (collection) => collection.name === COLLECTION_NAME
  );

  if (collectionExists) {
    console.log(
      `Qdrant collection "${COLLECTION_NAME}" already exists.`
    );

    return;
  }

  // Create a new collection.
  await qdrantClient.createCollection(COLLECTION_NAME, {
    vectors: {
      size: VECTOR_SIZE,
      distance: "Cosine",
    },
  });

  console.log(
    `Qdrant collection "${COLLECTION_NAME}" created successfully.`
  );
};

export const getManualChunksCollectionInfo = async () => {
  return await qdrantClient.getCollection(COLLECTION_NAME);
};

export const createChunkIndexPayloadIndex = async () => {
  await qdrantClient.createPayloadIndex(
    COLLECTION_NAME,
    {
      field_name: "chunkIndex",
      field_schema: "integer",
      wait: true,
    }
  );

  console.log(
    'Qdrant payload index "chunkIndex" created successfully.'
  );
};
