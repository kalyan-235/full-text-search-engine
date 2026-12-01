const express = require("express");
const router = express.Router();

const {
  search,
  getCategories,
  getSuggestions
} = require("../controllers/searchController");

// Get categories
router.get("/categories", getCategories);

router.get("/suggestions", getSuggestions);

// Search documents
router.get("/", search);

module.exports = router;