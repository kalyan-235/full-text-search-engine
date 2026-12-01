
const Document = require("../models/Document");
const IndexTerm = require("../models/IndexTerm");
const Posting = require("../models/Posting");

const preprocess = require("./preprocess");
const calculateBM25 = require("./bm25");
const expandQueryTerms = require("./fuzzySearch");

async function searchDocuments(query) {
  // 1. Validate query
  if (!query || !query.trim()) {
    throw new Error("Search query is required");
  }

  // 2. Preprocess search query
  const processedTerms = preprocess(query);

  // Remove duplicate terms
  const queryTerms = [...new Set(processedTerms)];

  if (queryTerms.length === 0) {
    return {
      query,
      processedTerms,
      totalResults: 0,
      fuzzySuggestions: {},
      results: []
    };
  }

  // 3. Find total indexed documents
  const totalDocuments = await Document.countDocuments({
    isIndexed: true
  });

  if (totalDocuments === 0) {
    return {
      query,
      processedTerms,
      totalResults: 0,
      fuzzySuggestions: {},
      results: []
    };
  }

  // 4. Calculate average document length
  const lengthData = await Document.aggregate([
    {
      $match: {
        isIndexed: true
      }
    },
    {
      $group: {
        _id: null,
        averageLength: {
          $avg: "$indexedWordCount"
        }
      }
    }
  ]);

  const averageDocumentLength =
    lengthData[0]?.averageLength || 1;

  // 5. Expand query terms using fuzzy matching
  const {
    expandedTerms,
    suggestions
  } = await expandQueryTerms(queryTerms);

  if (expandedTerms.length === 0) {
    return {
      query,
      processedTerms,
      totalDocuments,
      averageDocumentLength: Number(
        averageDocumentLength.toFixed(2)
      ),
      totalResults: 0,
      fuzzySuggestions: suggestions,
      results: []
    };
  }

  // 6. Find expanded terms in IndexTerm collection
  const indexTerms = await IndexTerm.find({
    term: { $in: expandedTerms }
  });

  const termFrequencyMap = new Map();

  indexTerms.forEach((item) => {
    termFrequencyMap.set(
      item.term,
      item.documentFrequency
    );
  });

  // 7. Find matching postings
  const postings = await Posting.find({
    term: { $in: expandedTerms }
  });

  // 8. Get unique matching document IDs
  const documentIds = [
    ...new Set(
      postings.map((posting) =>
        posting.documentId.toString()
      )
    )
  ];

  // 9. Fetch matching documents
  const documents = await Document.find({
    _id: { $in: documentIds },
    isIndexed: true
  }).select("title content category indexedWordCount");

  const documentMap = new Map();

  documents.forEach((document) => {
    documentMap.set(
      document._id.toString(),
      document
    );
  });

  // 10. Calculate BM25 scores
  const scores = new Map();

  for (const posting of postings) {
    const documentId = posting.documentId.toString();
    const document = documentMap.get(documentId);

    if (!document) continue;

    const documentFrequency =
      termFrequencyMap.get(posting.term);

    if (!documentFrequency) continue;

    const score = calculateBM25({
      termFrequency: posting.termFrequency,
      documentFrequency,
      totalDocuments,
      documentLength: document.indexedWordCount,
      averageDocumentLength
    });

    if (!scores.has(documentId)) {
      scores.set(documentId, {
        document,
        score: 0,
        matchedTerms: []
      });
    }

    const result = scores.get(documentId);

    result.score += score;
    result.matchedTerms.push(posting.term);
  }

  // 11. Sort by relevance score
  const results = Array.from(scores.values())
    .sort((a, b) => b.score - a.score)
    .map((item) => ({
      _id: item.document._id,
      title: item.document.title,
      content: item.document.content,
      category: item.document.category,
      score: Number(item.score.toFixed(6)),
      matchedTerms: item.matchedTerms
    }));

  // 12. Return search results
  return {
    query,
    processedTerms,
    totalDocuments,
    averageDocumentLength: Number(
      averageDocumentLength.toFixed(2)
    ),
    totalResults: results.length,
    fuzzySuggestions: suggestions,
    results
  };
}

module.exports = searchDocuments;
