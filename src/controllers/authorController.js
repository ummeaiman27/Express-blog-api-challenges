const Post = require("../models/Post");

const getPostsByAuthor = async (req, res) => {
  try {
    const author = req.params.author;

    const authorPosts = await Post.find({
      author: { $regex: `^${author}$`, $options: "i" }
    }).select("-_id");

    if (authorPosts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No posts found for author",
        error: `Author '${author}' has no posts`,
        code: "AUTHOR_NOT_FOUND"
      });
    }

    res.status(200).json({
      success: true,
      message: "Posts by author retrieved successfully",
      data: authorPosts,
      author,
      count: authorPosts.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      code: "INTERNAL_ERROR"
    });
  }
};
module.exports = { getPostsByAuthor };