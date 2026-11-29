
/**
 * Normalizes and cleans extracted PDF text.
 *
 * This function deliberately preserves line breaks
 * because they may represent headings, table rows,
 * or meaningful instruction boundaries.
 */
export const cleanExtractedText = (text) => {
  if (typeof text !== "string") {
    return "";
  }

  let cleanedText = text;

  // Normalize common Unicode ligatures.
  cleanedText = cleanedText
    .replace(/\uFB00/g, "ff")
    .replace(/\uFB01/g, "fi")
    .replace(/\uFB02/g, "fl")
    .replace(/\uFB03/g, "ffi")
    .replace(/\uFB04/g, "ffl")
    .replace(/\uFB05/g, "st")
    .replace(/\uFB06/g, "st");

  // Normalize line endings.
  cleanedText = cleanedText.replace(/\r\n?/g, "\n");

  // Remove unwanted control characters,
  // while preserving tabs and newlines.
  cleanedText = cleanedText.replace(
    /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,
    ""
  );

  // Normalize spaces and tabs within each line.
  cleanedText = cleanedText
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n");

  // Remove excessive blank lines.
  cleanedText = cleanedText.replace(/\n{3,}/g, "\n\n");

  // Remove blank lines at the beginning and end.
  cleanedText = cleanedText.trim();

  return cleanedText;
};
