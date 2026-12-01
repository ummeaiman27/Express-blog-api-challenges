
const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      unique: true,
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    author: {
      type: String,
      required: true,
      trim: true
    },
    content: {
      type: String,
      required: true,
      trim: true
    },
    published: {
      type: Boolean,
      default: false
    },
    createdAt: {
      type: String,
      default: () => new Date().toISOString().split("T")[0]
    }
  },
  { versionKey: false }
);

module.exports = mongoose.model("Post", postSchema);
