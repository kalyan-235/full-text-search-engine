const express = require("express");
const router = express.Router();

const {
  search,
  getCategories
} = require("../controllers/searchController");

// Get categories
router.get("/categories", getCategories);

// Search documents
router.get("/", search);

module.exports = router;