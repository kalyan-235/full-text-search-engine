
const mongoose = require("mongoose");
const Category = require("../models/Category");
const Document = require("../models/Document");

// 1. Create Category
const createCategory = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required"
      });
    }

    const categoryName = name.trim();

    const existingCategory = await Category.findOne({
      name: { $regex: `^${categoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
    });

    if (existingCategory) {
      return res.status(409).json({
        success: false,
        message: "Category already exists"
      });
    }

    const category = await Category.create({
      name: categoryName,
      description: description || "",
      isActive: isActive !== undefined ? isActive : true
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create category",
      error: error.message
    });
  }
};

// 2. Get All Categories
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ createdAt: -1 })
      .lean();

    const documentCounts = await Document.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 }
        }
      }
    ]);

    const countMap = new Map(
      documentCounts.map((item) => [item._id, item.count])
    );

    const formattedCategories = categories.map((category) => ({
      ...category,
      documentCount: countMap.get(category.name) || 0
    }));

    return res.status(200).json({
      success: true,
      totalCategories: formattedCategories.length,
      data: formattedCategories
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
      error: error.message
    });
  }
};

// 3. Get Single Category
const getSingleCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    const documentCount = await Document.countDocuments({
      category: category.name
    });

    return res.status(200).json({
      success: true,
      data: {
        ...category.toObject(),
        documentCount
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch category",
      error: error.message
    });
  }
};

// 4. Update Category
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    const oldName = category.name;

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category name cannot be empty"
        });
      }

      const newName = name.trim();

      const duplicate = await Category.findOne({
        _id: { $ne: id },
        name: { $regex: `^${newName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" }
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another category with this name already exists"
        });
      }

      if (newName !== oldName) {
        await Document.updateMany(
          { category: oldName },
          { $set: { category: newName } }
        );
      }

      category.name = newName;
    }

    if (description !== undefined) {
      category.description = description.trim();
    }

    if (isActive !== undefined) {
      category.isActive = isActive;
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update category",
      error: error.message
    });
  }
};

// 5. Delete Category
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID"
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    const documentCount = await Document.countDocuments({
      category: category.name
    });

    if (documentCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete category because documents are assigned to it",
        documentCount
      });
    }

    await Category.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
      data: {
        deletedCategoryId: id,
        deletedCategoryName: category.name
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete category",
      error: error.message
    });
  }
};

// 6. Category Statistics
const getCategoryStatistics = async (req, res) => {
  try {
    const totalCategories = await Category.countDocuments();
    const activeCategories = await Category.countDocuments({
      isActive: true
    });
    const inactiveCategories = await Category.countDocuments({
      isActive: false
    });

    const totalDocuments = await Document.countDocuments();

    const usedCategories = await Document.distinct("category", {
      category: { $nin: [null, ""] }
    });

    const emptyCategories = await Category.countDocuments({
      name: { $nin: usedCategories }
    });

    return res.status(200).json({
      success: true,
      data: {
        totalCategories,
        activeCategories,
        inactiveCategories,
        totalDocuments,
        usedCategories: usedCategories.length,
        emptyCategories
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch category statistics",
      error: error.message
    });
  }
};

// Get documents belonging to a particular category
const getCategoryDocuments = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate category ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID."
      });
    }

    // Find category
    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found."
      });
    }

    // Find documents assigned to this category
    const documents = await Document.find({
      category: category.name
    })
      .select(
        "title category totalWords isIndexed indexedWordCount createdAt updatedAt"
      )
      .sort({ createdAt: -1 });

    // Calculate statistics
    const totalDocuments = documents.length;

    const indexedDocuments = documents.filter(
      (document) => document.isIndexed
    ).length;

    const pendingDocuments = totalDocuments - indexedDocuments;

    return res.status(200).json({
      success: true,
      message: "Category documents fetched successfully.",
      data: {
        category,
        statistics: {
          totalDocuments,
          indexedDocuments,
          pendingDocuments
        },
        documents
      }
    });

  } catch (error) {
    console.error("Get category documents error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch category documents."
    });
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  getSingleCategory,
  updateCategory,
  deleteCategory,
  getCategoryStatistics,
  getCategoryDocuments
};
