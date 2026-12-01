
const Document = require("../models/Document");
const IndexTerm = require("../models/IndexTerm");
const Posting = require("../models/Posting");

const preprocess = require("./preprocess");

async function buildIndex(documentId) {
  try {
    // 1. Find document
    const document = await Document.findById(documentId);

    if (!document) {
      throw new Error("Document not found");
    }

    // 2. Combine title and content
    const text = `${document.title} ${document.content}`;

    // 3. Preprocess the text
    const tokens = preprocess(text);

    // 4. Group words with their positions
    const termMap = new Map();

    tokens.forEach((term, position) => {
      if (!termMap.has(term)) {
        termMap.set(term, []);
      }

      termMap.get(term).push(position);
    });

    // 5. Get old terms before deleting old postings
    const oldTerms = await Posting.distinct("term", {
      documentId: document._id
    });

    // 6. Delete old postings for this document
    await Posting.deleteMany({
      documentId: document._id
    });

    // 7. Create new postings
    const postingData = [];

    for (const [term, positions] of termMap.entries()) {
      postingData.push({
        term,
        documentId: document._id,
        termFrequency: positions.length,
        positions
      });
    }

    if (postingData.length > 0) {
      await Posting.insertMany(postingData);
    }

    // 8. Update document frequency for affected terms
    const affectedTerms = new Set([
      ...oldTerms,
      ...termMap.keys()
    ]);

    for (const term of affectedTerms) {
      const documentFrequency = await Posting.countDocuments({
        term
      });

      if (documentFrequency > 0) {
        await IndexTerm.updateOne(
          { term },
          {
            $set: { documentFrequency }
          },
          { upsert: true }
        );
      } else {
        await IndexTerm.deleteOne({ term });
      }
    }

    // 9. Mark document as indexed
    document.indexedWordCount = tokens.length;
    document.isIndexed = true;

    await document.save();

    return {
      documentId: document._id,
      title: document.title,
      totalProcessedWords: tokens.length,
      uniqueTerms: termMap.size,
      totalPostingsCreated: postingData.length,
      indexed: true
    };

  } catch (error) {
    throw error;
  }
}

module.exports = buildIndex;
