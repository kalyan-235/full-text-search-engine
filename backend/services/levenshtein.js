
function levenshteinDistance(word1, word2) {
  const rows = word1.length + 1;
  const cols = word2.length + 1;

  const matrix = Array.from(
    { length: rows },
    () => Array(cols).fill(0)
  );

  // Initial values
  for (let i = 0; i < rows; i++) {
    matrix[i][0] = i;
  }

  for (let j = 0; j < cols; j++) {
    matrix[0][j] = j;
  }

  // Calculate edit distances
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost =
        word1[i - 1] === word2[j - 1] ? 0 : 1;

      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,       // Deletion
        matrix[i][j - 1] + 1,       // Insertion
        matrix[i - 1][j - 1] + cost // Substitution
      );
    }
  }

  return matrix[rows - 1][cols - 1];
}

module.exports = levenshteinDistance;
