
function calculateBM25({
  termFrequency,
  documentFrequency,
  totalDocuments,
  documentLength,
  averageDocumentLength,
  k1 = 1.5,
  b = 0.75
}) {
  // IDF calculation
  const idf = Math.log(
    1 +
    (totalDocuments - documentFrequency + 0.5) /
    (documentFrequency + 0.5)
  );

  // Document length normalization
  const lengthNormalization =
    1 - b +
    b * (documentLength / averageDocumentLength);

  // TF component
  const tfScore =
    (termFrequency * (k1 + 1)) /
    (termFrequency + k1 * lengthNormalization);

  // Final BM25 score
  return idf * tfScore;
}

module.exports = calculateBM25;
