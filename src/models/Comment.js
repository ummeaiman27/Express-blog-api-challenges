
const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      unique: true,
      required: true
    },
    postId: {
      type: Number,
      required: true
    },
    user: {
      type: String,
      required: true,
      trim: true
    },
    comment: {
      type: String,
      required: true,
      trim: true
    },
    createdAt: {
      type: String,
      default: () => new Date().toISOString().split("T")[0]
    },

    updatedAt: {
      type: String,
      default: null
    }
  },
  { versionKey: false }
);

module.exports = mongoose.model("Comment", commentSchema);
