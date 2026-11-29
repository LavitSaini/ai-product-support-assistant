import "dotenv/config";

import {
  createChunkIndexPayloadIndex,
} from "../utils/qdrant-collection.util.js";

const run = async () => {
  await createChunkIndexPayloadIndex();
};

run().catch((error) => {
  console.error("Index creation failed:", error);
  process.exitCode = 1;
});