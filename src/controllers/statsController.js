
const Post = require("../models/posts");
const Comment = require("../models/Comments");

const getStats = async (req, res) => {
  try {
    const totalPosts = await Post.countDocuments();

    const publishedPosts = await Post.countDocuments({
      published: true
    });

    const unpublishedPosts = await Post.countDocuments({
      published: false
    });

    const totalComments = await Comment.countDocuments();

    res.status(200).json({
      success: true,
      data: {
        totalPosts,
        publishedPosts,
        unpublishedPosts,
        totalComments
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const healthCheck = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date()
  });
};

module.exports = { getStats, healthCheck };
