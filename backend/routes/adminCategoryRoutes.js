
const express = require("express");
const router = express.Router();

const protectAdmin = require("../middleware/adminAuthMiddleware");

const {
  createCategory,
  getAllCategories,
  getSingleCategory,
  updateCategory,
  deleteCategory,
  getCategoryStatistics,
  getCategoryDocuments
} = require("../controllers/adminCategoryController");

// All category routes require admin authentication
router.use(protectAdmin);

router.get("/statistics", getCategoryStatistics);
router.get("/", getAllCategories);
router.get("/:id", getSingleCategory);
router.post("/", createCategory);
router.put("/:id", updateCategory);
router.delete("/:id", deleteCategory);
router.get("/:id/documents", getCategoryDocuments);

module.exports = router;
