const mongoose = require("mongoose");

const Document = require("../models/Document");

// Get all documents
const getAllDocuments = async (req, res) => {
  try {
    const documents = await Document.find()
      .select("title category totalWords isIndexed indexedWordCount createdAt updatedAt")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: "Documents fetched successfully",
      totalDocuments: documents.length,
      data: documents
    });

  } catch (error) {
    console.error("Get all documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch documents"
    });
  }
};

// Get single document by ID
const getSingleDocument = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
    }

    // Find document
    const document = await Document.findById(id);

    // Check document existence
    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Document fetched successfully",
      data: document
    });

  } catch (error) {
    console.error("Get single document error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch document"
    });
  }
};


const addDocument = async (req, res) => {
  try {
    const { title, content, category } = req.body;

    // Validate required fields
    if (!title || !content || !category) {
      return res.status(400).json({
        success: false,
        message: "Title, content and category are required"
      });
    }

    // Validate empty spaces
    if (
      !title.trim() ||
      !content.trim() ||
      !category.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Fields cannot contain only empty spaces"
      });
    }

    // Calculate total words
    const totalWords = content.trim().split(/\s+/).length;

    // Create new document
    const document = await Document.create({
      title: title.trim(),
      content: content.trim(),
      category: category.trim(),
      totalWords,
      isIndexed: false,
      indexedWordCount: 0
    });

    return res.status(201).json({
      success: true,
      message: "Document added successfully",
      data: document
    });

  } catch (error) {
    console.error("Add document error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add document"
    });
  }
};


const updateDocument = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category } = req.body;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
    }

    // Validate request body
    if (
      title === undefined &&
      content === undefined &&
      category === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required to update"
      });
    }

    // Find existing document
    const document = await Document.findById(id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    // Validate and update title
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title cannot be empty"
        });
      }

      document.title = title.trim();
    }

    // Validate and update content
    if (content !== undefined) {
      if (typeof content !== "string" || !content.trim()) {
        return res.status(400).json({
          success: false,
          message: "Content cannot be empty"
        });
      }

      document.content = content.trim();

      // Recalculate word count
      document.totalWords = content.trim().split(/\s+/).length;

      // Updated content needs re-indexing
      document.isIndexed = false;
      document.indexedWordCount = 0;
    }

    // Validate and update category
    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category cannot be empty"
        });
      }

      document.category = category.trim();
    }

    // Save updated document
    await document.save();

    return res.status(200).json({
      success: true,
      message: "Document updated successfully",
      data: document
    });

  } catch (error) {
    console.error("Update document error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update document"
    });
  }
};


const deleteDocument = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid document ID"
      });
    }

    // Find and delete document
    const document = await Document.findByIdAndDelete(id);

    // Check if document exists
    if (!document) {
      return res.status(404).json({
        success: false,
        message: "Document not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Document deleted successfully",
      data: {
        deletedDocumentId: document._id,
        deletedDocumentTitle: document.title
      }
    });

  } catch (error) {
    console.error("Delete document error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete document"
    });
  }
};

module.exports = {
  getAllDocuments,
  getSingleDocument,
  addDocument,
  updateDocument,
  deleteDocument
};
