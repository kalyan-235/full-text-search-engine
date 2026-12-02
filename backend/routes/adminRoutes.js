
const express = require("express");
const router = express.Router();

const protectAdmin = require("../middleware/adminAuthMiddleware");

// All routes in this file require admin authentication
router.use(protectAdmin);

// Test protected admin dashboard route
router.get("/dashboard", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Admin Dashboard",
    data: {
      admin: req.admin
    }
  });
});

// Test protected document management route
router.get("/documents", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin can access document management",
    admin: req.admin
  });
});

module.exports = router;
