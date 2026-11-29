import "dotenv/config";
import { QdrantClient } from "@qdrant/js-client-rest";

const url = process.env.QDRANT_URL;
const apiKey = process.env.QDRANT_API_KEY;

if (!url || !apiKey) {
  throw new Error("QDRANT_URL or QDRANT_API_KEY is missing.");
}

const qdrantClient = new QdrantClient({
  url,
  apiKey,
});

export default qdrantClient;
