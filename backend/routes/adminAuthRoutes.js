
const express = require("express");
const router = express.Router();

const { adminLogin } = require("../controllers/adminAuthController");
const protectAdmin = require("../middleware/adminAuthMiddleware");

// Public login route
router.post("/login", adminLogin);

// Protected test route
router.get("/profile", protectAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Admin authentication successful",
    data: {
      admin: req.admin
    }
  });
});

module.exports = router;
