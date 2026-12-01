
const Document = require("../models/Document");
const IndexTerm = require("../models/IndexTerm");
const Posting = require("../models/Posting");

const preprocess = require("./preprocess");
const calculateBM25 = require("./bm25");
const expandQueryTerms = require("./fuzzySearch");
const highlightText = require("./highlighter");

// Pagination response helper
function createPagination(page, limit, totalResults) {
  const totalPages = Math.ceil(totalResults / limit);

  return {
    currentPage: page,
    limit,
    totalResults,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1
  };
}

async function searchDocuments(
  query,
  page = 1,
  limit = 10,
  category = "all",
  sort = "relevance"
) {
  // 1. Validate pagination
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));

  const skip = (page - 1) * limit;

  // 2. Validate sorting option
  const allowedSortOptions = ["relevance", "newest", "oldest"];

  if (!allowedSortOptions.includes(sort)) {
    sort = "relevance";
  }

  // 3. Validate query
  if (!query || !query.trim()) {
    throw new Error("Search query is required");
  }

  // 4. Preprocess query
  const processedTerms = preprocess(query);
  const queryTerms = [...new Set(processedTerms)];

  if (queryTerms.length === 0) {
    return {
      query,
      processedTerms,
      pagination: createPagination(page, limit, 0),
      fuzzySuggestions: {},
      results: []
    };
  }

  // 5. Count all indexed documents
  const totalDocuments = await Document.countDocuments({
    isIndexed: true
  });

  if (totalDocuments === 0) {
    return {
      query,
      processedTerms,
      totalDocuments: 0,
      pagination: createPagination(page, limit, 0),
      fuzzySuggestions: {},
      results: []
    };
  }

  // 6. Calculate average document length
  const lengthData = await Document.aggregate([
    { $match: { isIndexed: true } },
    {
      $group: {
        _id: null,
        averageLength: { $avg: "$indexedWordCount" }
      }
    }
  ]);

  const averageDocumentLength = lengthData[0]?.averageLength || 1;

  // 7. Fuzzy search
  const { expandedTerms, suggestions } =
    await expandQueryTerms(queryTerms);

  if (expandedTerms.length === 0) {
    return {
      query,
      processedTerms,
      totalDocuments,
      averageDocumentLength: Number(averageDocumentLength.toFixed(2)),
      pagination: createPagination(page, limit, 0),
      fuzzySuggestions: suggestions,
      results: []
    };
  }

  // 8. Find matching index terms
  const indexTerms = await IndexTerm.find({
    term: { $in: expandedTerms }
  });

  const termFrequencyMap = new Map();

  indexTerms.forEach((item) => {
    termFrequencyMap.set(item.term, item.documentFrequency);
  });

  // 9. Find matching postings
  const postings = await Posting.find({
    term: { $in: expandedTerms }
  });

  // 10. Get unique document IDs
  const documentIds = [
    ...new Set(
      postings.map((posting) => posting.documentId.toString())
    )
  ];

  // 11. Build document query with category filter
  const documentQuery = {
    _id: { $in: documentIds },
    isIndexed: true
  };

  if (category && category !== "all") {
    documentQuery.category = category;
  }

  // 12. Fetch matching documents
  const documents = await Document.find(documentQuery).select(
    "title content category indexedWordCount createdAt"
  );

  const documentMap = new Map();

  documents.forEach((document) => {
    documentMap.set(document._id.toString(), document);
  });

  // 13. Calculate BM25 scores
  const scores = new Map();

  for (const posting of postings) {
    const documentId = posting.documentId.toString();
    const document = documentMap.get(documentId);

    if (!document) continue;

    const documentFrequency = termFrequencyMap.get(posting.term);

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

  // 14. Convert scores into search results
  const allResults = Array.from(scores.values()).map((item) => ({
    _id: item.document._id,
    title: item.document.title,
    content: item.document.content,
    category: item.document.category,
    createdAt: item.document.createdAt,

    highlightedTitle: highlightText(
      item.document.title,
      item.matchedTerms
    ),

    highlightedContent: highlightText(
      item.document.content,
      item.matchedTerms
    ),

    score: Number(item.score.toFixed(6)),
    matchedTerms: [...new Set(item.matchedTerms)]
  }));

  // 15. Apply sorting
  if (sort === "newest") {
    allResults.sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  } else if (sort === "oldest") {
    allResults.sort(
      (a, b) =>
        new Date(a.createdAt || 0) - new Date(b.createdAt || 0)
    );
  } else {
    // Default: highest BM25 score first
    allResults.sort((a, b) => b.score - a.score);
  }

  // 16. Apply pagination after filtering and sorting
  const totalResults = allResults.length;

  const results = allResults.slice(skip, skip + limit);

  // 17. Return final response
  return {
    query,
    processedTerms,
    totalDocuments,
    averageDocumentLength: Number(averageDocumentLength.toFixed(2)),

    category,
    sort,

    pagination: createPagination(page, limit, totalResults),

    fuzzySuggestions: suggestions,
    results
  };
}

module.exports = searchDocuments;
