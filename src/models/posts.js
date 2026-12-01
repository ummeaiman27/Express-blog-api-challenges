const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  author: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  published: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: String
  },
  tags: {
    type: [String],
    default: []
  }
});

module.exports = mongoose.model("Post", postSchema);