
const Document = require("../models/Document");

// Helper function: Calculate word count
const calculateWordCount = (text) => {
  return text.trim().split(/\s+/).filter(Boolean).length;
};

// 1. CREATE DOCUMENT
const createDocument = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required"
      });
    }

    const totalWords = calculateWordCount(
      title + " " + content
    );

    const document = await Document.create({
      title,
      content,
      category,
      totalWords
    });

    res.status(201).json({
      success: true,
      message: "Document created successfully",
      document
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 2. GET ALL DOCUMENTS
const getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalDocuments: documents.length,
      documents
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// 3. GET SINGLE DOCUMENT
const getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(
      req.params.id
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.status(200).json({
      success: true,
      document
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid document ID"
    });
  }
};

// 4. UPDATE DOCUMENT
const updateDocument = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    const document = await Document.findById(
      req.params.id
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    if (title !== undefined) document.title = title;
    if (content !== undefined) document.content = content;
    if (category !== undefined) document.category = category;

    document.totalWords = calculateWordCount(
      document.title + " " + document.content
    );

    // Existing index will become outdated
    document.isIndexed = false;

    await document.save();

    res.status(200).json({
      success: true,
      message: "Document updated successfully",
      document
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// 5. DELETE DOCUMENT
const deleteDocument = async (req, res) => {
  try {
    const document = await Document.findByIdAndDelete(
      req.params.id
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Document deleted successfully"
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid document ID"
    });
  }
};

module.exports = {
  createDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument
};
