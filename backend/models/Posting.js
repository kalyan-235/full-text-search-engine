const mongoose = require("mongoose");

const postingSchema = new mongoose.Schema(
  {
    term: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },

    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true
    },

    // Number of times the term appears in this document
    termFrequency: {
      type: Number,
      required: true,
      min: 1
    },

    // Positions where the term appears
    positions: {
      type: [Number],
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Same term + same document should have only one posting
postingSchema.index(
  { term: 1, documentId: 1 },
  { unique: true }
);

// Helps retrieve all postings belonging to a document
postingSchema.index({ documentId: 1 });

module.exports = mongoose.model("Posting", postingSchema);