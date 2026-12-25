
const mongoose = require("mongoose");

const heroTextSchema = new mongoose.Schema(
  {
    line1: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    line2: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    line3: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HeroText", heroTextSchema);
