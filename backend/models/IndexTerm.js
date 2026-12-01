const mongoose = require("mongoose");

const indexTermSchema = new mongoose.Schema(
  {
    term: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },

    // How many documents contain this term
    documentFrequency: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("IndexTerm", indexTermSchema);