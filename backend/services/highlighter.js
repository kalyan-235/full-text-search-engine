
const preprocess = require("./preprocess");

// Escape HTML characters to prevent content from being interpreted as HTML.
function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function highlightText(text, searchTerms) {
  if (!text || !searchTerms || searchTerms.length === 0) {
    return escapeHtml(text || "");
  }

  const terms = new Set(searchTerms);

  // Split text into words while preserving spaces and punctuation.
  const parts = text.split(/([\p{L}\p{N}]+)/gu);

  return parts.map((part) => {
    // Keep punctuation and spaces unchanged.
    if (!/[\p{L}\p{N}]/u.test(part)) {
      return escapeHtml(part);
    }

    // Apply the same preprocessing used by the search engine.
    const processedWords = preprocess(part);

    const isMatch = processedWords.some((word) => terms.has(word));

    const safeWord = escapeHtml(part);

    return isMatch ? `<mark>${safeWord}</mark>` : safeWord;
  }).join("");
}

module.exports = highlightText;
