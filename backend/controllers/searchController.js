
const searchDocuments = require("../services/searchService");

const search = async (req, res) => {
  try {
    const { q, page, limit } = req.query;

    const result = await searchDocuments(q, page, limit);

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

module.exports = { search };
