
const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: 2,
      maxlength: 200
    },

    content: {
      type: String,
      required: [true, "Content is required"],
      trim: true
    },

    category: {
      type: String,
      default: "General",
      trim: true
    },

    totalWords: {
      type: Number,
      default: 0
    },
    
    indexedWordCount: {
      type: Number,
      default: 0
    },

    isIndexed: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "Document",
  documentSchema
);
