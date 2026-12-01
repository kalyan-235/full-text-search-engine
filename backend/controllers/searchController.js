const searchDocuments = require("../services/searchService");
const Document = require("../models/Document");
const IndexTerm = require("../models/IndexTerm");

// Search API
const search = async (req, res) => {
  try {
    const { q, page, limit, category, sort } = req.query;

    const result = await searchDocuments(
      q,
      page,
      limit,
      category,
      sort
    );

    res.status(200).json({
      success: true,
      message: "Search completed successfully",
      data: result
    });

  } catch (error) {
    const statusCode =
      error.message === "Search query is required"
        ? 400
        : 500;

    res.status(statusCode).json({
      success: false,
      message: error.message
    });
  }
};

// Get unique categories from MongoDB
const getCategories = async (req, res) => {
  try {
    const categories = await Document.distinct("category", {
      isIndexed: true,
      category: { $nin: [null, ""] }
    });

    categories.sort((a, b) => a.localeCompare(b));

    res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: categories
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch categories",
      error: error.message
    });
  }
};

const getSuggestions = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(200).json({
        success: true,
        message: "Enter at least 2 characters",
        data: []
      });
    }

    const searchTerm = q.trim().toLowerCase();

    const escapedQuery = searchTerm.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const suggestions = await IndexTerm.find({
      term: {
        $regex: `^${escapedQuery}`
      }
    })
      .sort({ documentFrequency: -1, term: 1 })
      .limit(8)
      .select("term -_id")
      .lean();

    res.status(200).json({
      success: true,
      message: "Suggestions fetched successfully",
      data: suggestions.map((item) => item.term)
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch suggestions",
      error: error.message
    });
  }
};

module.exports = {
  search,
  getCategories,
  getSuggestions
};