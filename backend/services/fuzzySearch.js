
const IndexTerm = require("../models/IndexTerm");
const levenshteinDistance = require("./levenshtein");

function getMaxDistance(word) {
  if (word.length <= 2) return 0;
  if (word.length <= 4) return 1;
  return 2;
}

async function expandQueryTerms(queryTerms) {
  // Get indexed vocabulary from MongoDB
  const indexTerms = await IndexTerm.find({})
    .select("term")
    .lean();

  const vocabulary = indexTerms.map(item => item.term);
  const vocabularySet = new Set(vocabulary);

  const expandedTerms = new Set();
  const suggestions = {};

  for (const queryTerm of queryTerms) {
    // Exact match
    if (vocabularySet.has(queryTerm)) {
      expandedTerms.add(queryTerm);
      continue;
    }

    // Find closest matching terms
    const maxDistance = getMaxDistance(queryTerm);

    const matches = vocabulary
      .map(term => ({
        term,
        distance: levenshteinDistance(queryTerm, term)
      }))
      .filter(item => item.distance > 0 &&
                      item.distance <= maxDistance)
      .sort((a, b) => a.distance - b.distance);

    if (matches.length > 0) {
      // Keep only the closest matches
      const bestDistance = matches[0].distance;

      const bestMatches = matches
        .filter(item => item.distance === bestDistance)
        .slice(0, 3)
        .map(item => item.term);

      bestMatches.forEach(term => expandedTerms.add(term));

      suggestions[queryTerm] = bestMatches;
    }
  }

  return {
    expandedTerms: [...expandedTerms],
    suggestions
  };
}

module.exports = expandQueryTerms;
