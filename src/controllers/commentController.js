
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const Counter = require("../models/Counter");
const Joi = require("joi");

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

    const schema = Joi.object({
      user: Joi.string().trim().required(),
      comment: Joi.string().trim().required().messages({
        "any.required": "Comment text is required",
        "string.empty": "Comment text is required"
      })
    });

    const { error, value } = schema.validate(req.body, {
      abortEarly: false
    });

    if (error) {
      const commentError = error.details.find(
        item => item.path[0] === "comment"
      );

      return res.status(400).json({
        success: false,
        message: "Invalid comment data",
        error: commentError
          ? "Comment text is required"
          : "User is required",
        code: "INVALID_COMMENT"
      });
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "commentId" },
      { $inc: { value: 1 } },
      { returnDocument: "after", upsert: true }
    );

    const newComment = await Comment.create({
      id: counter.value,
      postId,
      user: value.user,
      comment: value.comment,
      createdAt: "2024-01-18"
    });

    const commentData = newComment.toObject();
    delete commentData._id;

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: commentData
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Database connection failed",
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

    return res.status(200).json({
      success: true,
      message: "Comments retrieved successfully",
      data: commentsWithPostTitles,
      count: commentsWithPostTitles.length
    });

  } catch (error) {
    return res.status(500).json({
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

    const updatedComment = await Comment.findOneAndUpdate(
      { id: commentId },
      {
        $set: {
          comment: updatedText,
          updatedAt: new Date().toISOString().split("T")[0]
        }
      },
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

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: updatedComment
    });

  } catch (error) {
    return res.status(500).json({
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

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
      data: {
        deletedComment: {
          id: deletedComment.id,
          postId: deletedComment.postId,
          user: deletedComment.user
        }
      }
    });

  } catch (error) {
    return res.status(500).json({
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
