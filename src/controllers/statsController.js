
const Post = require("../models/posts");
const Comment = require("../models/Comments");

const getStats = async (req, res) => {
  try {
    const totalPosts = await Post.countDocuments();

    const publishedPosts = await Post.countDocuments({
      published: true
    });

    const draftPosts = await Post.countDocuments({
      published: false
    });

    const totalComments = await Comment.countDocuments();

    const authors = await Post.aggregate([
      {
        $group: {
          _id: "$author",
          postCount: { $sum: 1 }
        }
      },
      {
        $sort: { postCount: -1 }
      }
    ]);

    const topAuthors = authors.map(author => ({
      author: author._id,
      postCount: author.postCount
    }));

    const commentsPerPost = totalPosts === 0
      ? 0
      : Number((totalComments / totalPosts).toFixed(2));

    const recentComment = await Comment.findOne()
      .sort({ _id: -1 });

    const recentActivity = recentComment
      ? recentComment.createdAt
      : null;

    res.status(200).json({
      success: true,
      message: "Blog statistics retrieved",
      data: {
        totalPosts,
        publishedPosts,
        draftPosts,
        totalComments,
        topAuthors,
        commentsPerPost,
        recentActivity
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { getStats };
