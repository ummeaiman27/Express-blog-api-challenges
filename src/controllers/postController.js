
const Post = require("../models/posts");
const Comment = require("../models/Comments");
const postSchema = require("../validation/posts");
const mongoose = require("mongoose");

const createPost = async (req, res) => {
  try {
    const { error } = postSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
        data: {}
      });
    }

    const newPost = await Post.create(req.body);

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

    const previousStatus = post.published;

    post.published = !post.published;
    await post.save();

    res.status(200).json({
      success: true,
      message: "Post publication status updated",
      data: {
        id: post._id,
        title: post.title,
        author: post.author,
        published: post.published,
        previousStatus,
        updatedAt: new Date().toISOString().split("T")[0]
      }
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
    const { postIds } = req.body;

    if (!Array.isArray(postIds) || postIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid deletion request",
        error: "postIds must be a non-empty array of MongoDB IDs",
        code: "INVALID_IDS"
      });
    }

    const invalidIds = postIds.filter(
      id => !mongoose.Types.ObjectId.isValid(id)
    );

    if (invalidIds.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid deletion request",
        error: "postIds must contain valid MongoDB IDs",
        code: "INVALID_IDS"
      });
    }

    const posts = await Post.find({
      _id: { $in: postIds }
    });

    const foundIds = posts.map(post => post._id);

    const failedDeletions = postIds.filter(
      id => !foundIds.some(foundId => foundId.toString() === id)
    );

    const commentResult = await Comment.deleteMany({
      postId: { $in: foundIds }
    });

    const postResult = await Post.deleteMany({
      _id: { $in: foundIds }
    });

    res.status(200).json({
      success: true,
      message: "Bulk deletion completed",
      data: {
        deletedPosts: postResult.deletedCount,
        deletedComments: commentResult.deletedCount,
        failedDeletions,
        summary: `Successfully deleted ${postResult.deletedCount} posts and ${commentResult.deletedCount} comments`
      }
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
