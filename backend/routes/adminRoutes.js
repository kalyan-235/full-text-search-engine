
const express = require("express");
const router = express.Router();

const protectAdmin = require("../middleware/adminAuthMiddleware");
const { getDashboardStats } = require("../controllers/adminDashboardController");
const {
  getIndexStatistics,
  getAllIndexedDocuments,
  buildOrRebuildIndex,
  deleteDocumentIndex,
  getIndexTerms
} = require("../controllers/adminIndexController");
const {
  getAllDocuments,
  getSingleDocument,
  addDocument,
  updateDocument,
  deleteDocument
} = require("../controllers/adminDocumentController");

const {
  getAdminAnalytics
} = require("../controllers/adminAnalyticsController");

// Protect all admin routes
router.use(protectAdmin);

// Admin Dashboard - Statistics
router.get("/dashboard", getDashboardStats);

// Index Management - Statistics
router.get("/index/statistics", getIndexStatistics);

// Index Management - Indexed Documents
router.get("/index/documents", getAllIndexedDocuments);

// Index Management - Build/Rebuild Index
router.post("/index/documents/:id/build", buildOrRebuildIndex);

// Delete Document Index
router.delete("/index/documents/:id", deleteDocumentIndex);

// Get All Index Terms
router.get("/index/terms", getIndexTerms);

router.get("/documents", getAllDocuments);

// Get single document by ID
router.get("/documents/:id", getSingleDocument);

// Add new document
router.post("/documents", addDocument);

// Update document
router.put("/documents/:id", updateDocument);

// Delete document
router.delete("/documents/:id", deleteDocument);

// Admin Analytics
router.get("/analytics", getAdminAnalytics);

module.exports = router;
