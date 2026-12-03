
const mongoose = require("mongoose");

const Document = require("../models/Document");
const IndexTerm = require("../models/IndexTerm");
const Posting = require("../models/Posting");
const buildIndex = require("../services/indexBuilder");

// Get Index Statistics
const getIndexStatistics = async (req, res) => {
  try {
    // Document statistics
    const totalDocuments = await Document.countDocuments();

    const indexedDocuments = await Document.countDocuments({
      isIndexed: true
    });

    const pendingDocuments = totalDocuments - indexedDocuments;

    // Inverted index statistics
    const totalIndexedTerms = await IndexTerm.countDocuments();

    const totalPostings = await Posting.countDocuments();

    return res.status(200).json({
      success: true,
      message: "Index statistics fetched successfully",

      data: {
        totalDocuments,
        indexedDocuments,
        pendingDocuments,
        totalIndexedTerms,
        totalPostings
      }
    });

  } catch (error) {
    console.error("Index statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch index statistics"
    });
  }
};

// Get All Indexed Documents
const getAllIndexedDocuments = async (req, res) => {
  try {
    const documents = await Document.find()
      .select(
        "title category totalWords isIndexed indexedWordCount createdAt updatedAt"
      )
      .sort({ updatedAt: -1 });

    const formattedDocuments = documents.map((doc) => ({
      _id: doc._id,
      title: doc.title,
      category: doc.category,
      totalWords: doc.totalWords,
      isIndexed: doc.isIndexed,
      indexedWordCount: doc.indexedWordCount,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
      indexStatus: doc.isIndexed ? "Indexed" : "Pending"
    }));

    return res.status(200).json({
      success: true,
      message: "Indexed documents fetched successfully",
      totalDocuments: formattedDocuments.length,
      data: formattedDocuments
    });

  } catch (error) {
    console.error("Get indexed documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch indexed documents"
    });
  }
};


// Build / Rebuild Document Index
const buildOrRebuildIndex = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate document ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
    }

    // Build or rebuild index using existing service
    const indexResult = await buildIndex(id);

    return res.status(200).json({
      success: true,
      message: "Document index built successfully",
      data: indexResult
    });

  } catch (error) {
    console.error("Build/Rebuild index error:", error);

    if (error.message === "Document not found") {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to build document index"
    });
  }
};


// Delete Document Index
const deleteDocumentIndex = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Validate document ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
    }

    // 2. Check whether document exists
    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    // 3. Get all unique terms associated with this document
    const documentTerms = await Posting.distinct("term", {
      documentId: document._id
    });

    // 4. Delete all postings belonging to this document
    const deleteResult = await Posting.deleteMany({
      documentId: document._id
    });

    // 5. Update document frequency for affected terms
    for (const term of documentTerms) {
      const remainingPostings = await Posting.countDocuments({
        term: term
      });

      if (remainingPostings === 0) {
        // Remove terms that no longer have any postings
        await IndexTerm.deleteOne({
          term: term
        });
      } else {
        // Update document frequency
        await IndexTerm.updateOne(
          { term: term },
          {
            $set: {
              documentFrequency: remainingPostings
            }
          }
        );
      }
    }

    // 6. Mark document as pending
    document.isIndexed = false;
    document.indexedWordCount = 0;

    await document.save();

    return res.status(200).json({
      success: true,
      message: "Document index deleted successfully",

      data: {
        documentId: document._id,
        documentTitle: document.title,
        deletedPostings: deleteResult.deletedCount,
        affectedTerms: documentTerms.length,
        indexStatus: "Pending"
      }
    });

  } catch (error) {
    console.error("Delete document index error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete document index"
    });
  }
};

// Get All Index Terms
const getIndexTerms = async (req, res) => {
  try {
    const terms = await IndexTerm.find()
      .select("term documentFrequency")
      .sort({ term: 1 });

    return res.status(200).json({
      success: true,
      message: "Index terms fetched successfully",
      totalTerms: terms.length,
      data: terms
    });

  } catch (error) {
    console.error("Get index terms error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch index terms"
    });
  }
};

module.exports = {
  getIndexStatistics,
  getAllIndexedDocuments,
  buildOrRebuildIndex,
  deleteDocumentIndex,
  getIndexTerms
};

