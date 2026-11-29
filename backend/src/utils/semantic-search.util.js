
import "dotenv/config";
import qdrantClient from "../config/qdrant.js";
import { generateEmbedding } from "./embedding.util.js";

const COLLECTION_NAME =
  process.env.QDRANT_COLLECTION || "product_manual_chunks";

const MIN_SCORE = Number(process.env.RAG_MIN_SCORE ?? 0.55);

export const semanticSearch = async ({
  queryText,
  productId,
  limit = 5,
}) => {
  if (!queryText?.trim()) {
    throw new Error("Search query cannot be empty.");
  }

  if (!productId) {
    throw new Error("Product ID is required.");
  }

  const queryVector = await generateEmbedding(
    queryText.trim(),
    "RETRIEVAL_QUERY"
  );

  const response = await qdrantClient.query(COLLECTION_NAME, {
    query: queryVector,
    filter: {
      must: [
        {
          key: "productId",
          match: { value: productId.toString() },
        },
      ],
    },
    limit,
    with_payload: true,
    with_vector: false,
  });

  const relevantPoints = (response.points || []).filter(
    (point) => point.score >= MIN_SCORE
  );

  return relevantPoints.map((point) => ({
    score: point.score,
    manualId: point.payload.manualId,
    chunkId: point.payload.chunkId,
    chunkIndex: point.payload.chunkIndex,
    pageNumbers: point.payload.pageNumbers,
    content: point.payload.content,
  }));
};
