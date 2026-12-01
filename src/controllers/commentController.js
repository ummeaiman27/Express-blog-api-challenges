
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const Counter = require("../models/Counter");

const addComment = async (req, res) => {
  try {
    const postId = Number(req.params.id);

    const post = await Post.findOne({ id: postId });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Cannot add comment to non-existent post",
        error: `Post with id ${postId} not found`,
        code: "POST_NOT_FOUND"
      });
    }

    const { user, comment } = req.body;

    if (
      typeof user !== "string" ||
      !user.trim() ||
      typeof comment !== "string" ||
      !comment.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment data",
        error: "User and comment text are required",
        code: "INVALID_COMMENT"
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "commentId" },
      { $inc: { value: 1 } },
      { new: true, upsert: true }
    );

    const newComment = await Comment.create({
      id: counter.value,
      postId,
      user: user.trim(),
      comment: comment.trim()
    });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: newComment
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

const getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find().select("-_id");

    const commentsWithPostTitles = await Promise.all(
      comments.map(async (comment) => {
        const post = await Post.findOne({ id: comment.postId });

        return {
          ...comment.toObject(),
          postTitle: post ? post.title : null
        };
      })
    );

    res.status(200).json({
      success: true,
      count: commentsWithPostTitles.length,
      data: commentsWithPostTitles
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

const updateComment = async (req, res) => {
  try {
    const commentId = Number(req.params.id);
    const { comment: updatedText } = req.body;

    if (typeof updatedText !== "string" || !updatedText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment data",
        error: "Comment text is required",
        code: "INVALID_COMMENT"
      });
    }

    const updatedComment = await Comment.findOneAndUpdate(
      { id: commentId },
      { comment: updatedText.trim() },
      { new: true, runValidators: true }
    ).select("-_id");

    if (!updatedComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
        error: `No comment found with id ${commentId}`,
        code: "COMMENT_NOT_FOUND"
      });
    }

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: updatedComment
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

const deleteComment = async (req, res) => {
  try {
    const commentId = Number(req.params.id);

    const deletedComment = await Comment.findOneAndDelete({
      id: commentId
    });

    if (!deletedComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found",
        error: `No comment found with id ${commentId}`,
        code: "COMMENT_NOT_FOUND"
      });
    }

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully"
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

module.exports = {
  addComment,
  getAllComments,
  updateComment,
  deleteComment
};
