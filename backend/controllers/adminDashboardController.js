
const Document = require("../models/Document");
const IndexTerm = require("../models/IndexTerm");
const Posting = require("../models/Posting");

const getDashboardStats = async (req, res) => {
  try {
    // 1. Get document statistics
    const totalDocuments = await Document.countDocuments();

    const indexedDocuments = await Document.countDocuments({
      isIndexed: true
    });

    const pendingDocuments = totalDocuments - indexedDocuments;

    // 2. Get index statistics
    const totalIndexedTerms = await IndexTerm.countDocuments();

    const totalPostings = await Posting.countDocuments();

    // 3. Get total categories
    const categories = await Document.distinct("category", {
      category: { $nin: [null, ""] }
    });

    const totalCategories = categories.length;

    // 4. Get recently added documents
    const recentDocuments = await Document.find()
      .select("title category createdAt isIndexed")
      .sort({ createdAt: -1 })
      .limit(5);

    // 5. Send dashboard response
    return res.status(200).json({
      success: true,
      message: "Admin dashboard statistics fetched successfully",
      data: {
        overview: {
          totalDocuments,
          indexedDocuments,
          pendingDocuments,
          totalIndexedTerms,
          totalPostings,
          totalCategories
        },
        recentDocuments
      }
    });

  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch dashboard statistics"
    });
  }
};

module.exports = { getDashboardStats };
