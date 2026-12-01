
const buildIndex = require("../services/indexBuilder");

const indexDocument = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await buildIndex(id);

    res.status(200).json({
      success: true,
      message: "Document indexed successfully!",
      data: result
    });

  } catch (error) {
    const statusCode =
      error.message === "Document not found" ? 404 : 500;

    res.status(statusCode).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  indexDocument
};
