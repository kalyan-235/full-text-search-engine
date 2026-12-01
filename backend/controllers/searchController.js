const searchDocuments = require("../services/searchService");
const Document = require("../models/Document");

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

module.exports = {
  search,
  getCategories
};