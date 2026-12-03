
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const adminAuthRoutes = require("./routes/adminAuthRoutes");
const adminRoutes = require("./routes/adminRoutes");
const adminCategoryRoutes = require("./routes/adminCategoryRoutes");

const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/admin", adminAuthRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);

app.use("/api/documents", require("./routes/documentRoutes"));
app.use("/api/search", require("./routes/searchRoutes"));

// MongoDB connection
connectDB();

// Test API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Full Text Search Engine API is running!"
  });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
