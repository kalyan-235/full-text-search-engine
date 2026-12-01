
const express = require("express");

const router = express.Router();

const {
  createDocument,
  getAllDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument
} = require("../controllers/documentController");

const {
  indexDocument
} = require("../controllers/indexController");

// Build inverted index
router.post("/:id/index", indexDocument);

// Create
router.post("/", createDocument);

// Get all
router.get("/", getAllDocuments);

// Get single
router.get("/:id", getDocumentById);

// Update
router.put("/:id", updateDocument);

// Delete
router.delete("/:id", deleteDocument);

module.exports = router;
