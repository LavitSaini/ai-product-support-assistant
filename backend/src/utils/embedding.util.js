import "dotenv/config";
import genAI from "../config/gemini.js";

const MODEL = process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001";

const DIMENSIONS = Number(process.env.GEMINI_EMBEDDING_DIMENSIONS || 768);

/**
 * Generate an embedding vector for a text.
 */
export const generateEmbedding = async (text, taskType) => {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Text must be a non-empty string.");
  }

  const response = await genAI.models.embedContent({
    model: MODEL,
    contents: text,
    config: {
      outputDimensionality: DIMENSIONS,
      taskType: taskType || "RETRIEVAL_DOCUMENT",
    },
  });

  const embedding = response.embeddings?.[0]?.values;

  if (!embedding || embedding.length !== DIMENSIONS) {
    throw new Error(`Invalid embedding dimensions. Expected ${DIMENSIONS}.`);
  }

  return embedding;
};
