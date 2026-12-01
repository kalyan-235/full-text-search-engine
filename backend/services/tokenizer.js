const normalizeText = require("./normalization");

function tokenize(text) {
  const normalizedText = normalizeText(text);

  if (!normalizedText) {
    return [];
  }

  return normalizedText.split(" ");
}

module.exports = tokenize;