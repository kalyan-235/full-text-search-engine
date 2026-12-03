
const Document = require("../models/Document");
const Category = require("../models/Category");
const IndexTerm = require("../models/IndexTerm");
const Posting = require("../models/Posting");

// Admin Analytics Dashboard
const getAdminAnalytics = async (req, res) => {
  try {
    // 1. Overall Statistics
    const [
      totalDocuments,
      indexedDocuments,
      totalCategories,
      activeCategories,
      totalIndexedTerms,
      totalPostings,
      recentDocuments,
      categoryData,
      monthlyData
    ] = await Promise.all([
      Document.countDocuments(),

      Document.countDocuments({
        isIndexed: true
      }),

      Category.countDocuments(),

      Category.countDocuments({
        isActive: true
      }),

      IndexTerm.countDocuments(),

      Posting.countDocuments(),

      Document.find()
        .select("title category totalWords isIndexed createdAt")
        .sort({ createdAt: -1 })
        .limit(5),

      // 2. Category-wise document distribution
      Document.aggregate([
        {
          $group: {
            _id: "$category",
            documentCount: { $sum: 1 }
          }
        },
        {
          $sort: {
            documentCount: -1
          }
        }
      ]),

      // 3. Monthly document growth (last 6 months)
      Document.aggregate([
        {
          $match: {
            createdAt: {
              $gte: new Date(
                new Date().getFullYear(),
                new Date().getMonth() - 5,
                1
              )
            }
          }
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt"
              }
            },
            documentCount: {
              $sum: 1
            }
          }
        },
        {
          $sort: {
            _id: 1
          }
        }
      ])
    ]);

    // 4. Calculate pending documents
    const pendingDocuments =
      totalDocuments - indexedDocuments;

    // 5. Prepare monthly chart data
    const monthlyMap = {};

    monthlyData.forEach((item) => {
      monthlyMap[item._id] = item.documentCount;
    });

    const monthlyGrowth = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const key = `${year}-${month}`;

      monthlyGrowth.push({
        month: date.toLocaleString("en-US", {
          month: "short",
          year: "numeric"
        }),
        documents: monthlyMap[key] || 0
      });
    }

    // 6. Prepare category distribution
    const categoryDistribution = categoryData.map((item) => ({
      category: item._id || "Uncategorized",
      documents: item.documentCount
    }));

    // 7. Index status chart
    const indexStatus = [
      {
        status: "Indexed",
        count: indexedDocuments
      },
      {
        status: "Pending",
        count: pendingDocuments
      }
    ];

    // 8. Final response
    return res.status(200).json({
      success: true,
      message: "Analytics data fetched successfully.",

      data: {
        overview: {
          totalDocuments,
          indexedDocuments,
          pendingDocuments,
          totalCategories,
          activeCategories,
          inactiveCategories: totalCategories - activeCategories,
          totalIndexedTerms,
          totalPostings
        },

        monthlyGrowth,

        categoryDistribution,

        indexStatus,

        recentDocuments
      }
    });

  } catch (error) {
    console.error("Admin analytics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch analytics data."
    });
  }
};

module.exports = {
  getAdminAnalytics
};
