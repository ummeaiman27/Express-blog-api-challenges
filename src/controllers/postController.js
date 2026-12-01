
const Post = require("../models/posts");
const Comment = require("../models/Comments");

const createPost = async (req, res) => {
  try {
    const { title, author, content, published, createdAt, tags } = req.body;

    if (!title || !author || !content) {
      return res.status(400).json({
        success: false,
        message: "Title, author and content are required"
      });
    }

    const newPost = await Post.create({
      title,
      author,
      content,
      published,
      createdAt,
      tags
    });

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: newPost
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const getAllPosts = async (req, res) => {
  try {
    const publishedPosts = await Post.find({ published: true });

    res.status(200).json(publishedPosts);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const togglePublish = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    post.published = !post.published;
    await post.save();

    res.status(200).json({
      success: true,
      message: "Post publication status updated",
      data: post
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

const bulkDeletePosts = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide an array of post IDs"
      });
    }

    const deletedPosts = await Post.find({
      _id: { $in: ids }
    });

    const deletedPostIds = deletedPosts.map(post => post._id);

    const deletedComments = await Comment.deleteMany({
      postId: { $in: deletedPostIds }
    });

    await Post.deleteMany({
      _id: { $in: deletedPostIds }
    });

    res.status(200).json({
      success: true,
      message: "Posts and related comments deleted successfully",
      deletedPosts: deletedPosts.length,
      deletedComments: deletedComments.deletedCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createPost,
  getAllPosts,
  togglePublish,
  bulkDeletePosts
};
