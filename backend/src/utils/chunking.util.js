const DEFAULT_CHUNK_SIZE = 1800;
const DEFAULT_OVERLAP = 250;

/**
 * Split a long paragraph into smaller pieces.
 * Prefer sentence boundaries whenever possible.
 */
const splitLongParagraph = (paragraph, chunkSize) => {
  if (paragraph.length <= chunkSize) {
    return [paragraph];
  }

  const sentences = paragraph.match(
    /[^.!?]+(?:[.!?]+["')\]]*)?(?:\s+|$)/g
  );

  if (!sentences || sentences.length === 0) {
    const pieces = [];

    for (let i = 0; i < paragraph.length; i += chunkSize) {
      pieces.push(paragraph.slice(i, i + chunkSize));
    }

    return pieces;
  }

  const pieces = [];
  let current = "";

  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();

    if (!trimmedSentence) continue;

    if (
      current.length + trimmedSentence.length + 1 <= chunkSize
    ) {
      current = current
        ? `${current} ${trimmedSentence}`
        : trimmedSentence;
    } else {
      if (current) {
        pieces.push(current);
      }

      if (trimmedSentence.length > chunkSize) {
        const smallerPieces = [];

        for (
          let i = 0;
          i < trimmedSentence.length;
          i += chunkSize
        ) {
          smallerPieces.push(
            trimmedSentence.slice(i, i + chunkSize)
          );
        }

        pieces.push(...smallerPieces);
        current = "";
      } else {
        current = trimmedSentence;
      }
    }
  }

  if (current) {
    pieces.push(current);
  }

  return pieces;
};

/**
 * Generate chunks from text belonging to a single PDF page.
 */
export const createPageChunks = (
  text,
  pageNumber,
  options = {}
) => {
  const chunkSize = options.chunkSize ?? DEFAULT_CHUNK_SIZE;
  const overlap = options.overlap ?? DEFAULT_OVERLAP;

  if (!Number.isInteger(chunkSize) || chunkSize <= 0) {
    throw new Error("chunkSize must be a positive integer.");
  }

  if (
    !Number.isInteger(overlap) ||
    overlap < 0 ||
    overlap >= chunkSize
  ) {
    throw new Error("overlap must be between 0 and chunkSize.");
  }

  if (typeof text !== "string" || !text.trim()) {
    return [];
  }

  // Reserve space for the overlap so that the final
  // chunk size stays within the target size.
  const effectiveChunkSize = chunkSize - overlap;

  // Split text into paragraphs.
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  // Split oversized paragraphs into smaller units.
  const units = paragraphs.flatMap((paragraph) =>
    splitLongParagraph(paragraph, effectiveChunkSize)
  );

  // Combine units into chunks.
  const chunks = [];
  let current = "";

  for (const unit of units) {
    const candidate = current
      ? `${current}\n\n${unit}`
      : unit;

    if (candidate.length <= effectiveChunkSize) {
      current = candidate;
    } else {
      if (current) {
        chunks.push(current);
      }

      current = unit;
    }
  }

  if (current) {
    chunks.push(current);
  }

  // Add overlap from the preceding chunk.
  const finalChunks = chunks.map((content, index) => {
    if (index === 0 || overlap === 0) {
      return content;
    }

    const previousChunk = chunks[index - 1];

    let overlapText = previousChunk.slice(-overlap);

    // Avoid starting the overlap in the middle of a word.
    const firstSpace = overlapText.indexOf(" ");

    if (firstSpace !== -1) {
      overlapText = overlapText.slice(firstSpace + 1);
    }

    return `${overlapText}\n\n${content}`;
  });

  return finalChunks.map((content) => {
    const trimmedContent = content.trim();

    return {
      pageNumber,
      content: trimmedContent,
      characterCount: trimmedContent.length,
    };
  });
};