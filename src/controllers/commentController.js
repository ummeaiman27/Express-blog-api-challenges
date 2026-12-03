
const Comment = require("../models/Comments");
const Post = require("../models/posts");
const commentSchema = require("../validation/comments");

const addComment = async (req, res) => {
  try {
    const { error } = commentSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
        data: {}
      });
    }

    const { postId, user, comment } = req.body;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const newComment = await Comment.create({
      postId,
      user,
      comment
    });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: newComment
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

   

const getAllComments = async (req, res) => {
  try {
    const comments = await Comment.find().populate("postId", "title");

    const formattedComments = comments.map(comment => ({
      id: comment._id,
      postId: comment.postId ? comment.postId._id : null,
      postTitle: comment.postId ? comment.postId.title : null,
      user: comment.user,
      comment: comment.comment,
      createdAt: comment.createdAt
    }));

    res.status(200).json({
      success: true,
      message: "Comments retrieved successfully",
      data: formattedComments,
      count: formattedComments.length
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



const updateComment = async (req, res) => {
  try {
    const { comment } = req.body;

    if (!comment) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required"
      });
    }

    const existingComment = await Comment.findById(req.params.id);

    if (!existingComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    existingComment.comment = comment;

    if (!existingComment.createdAt) {
      existingComment.createdAt = new Date().toISOString().split("T")[0];
    }

    await existingComment.save();

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: {
        id: existingComment._id,
        postId: existingComment.postId,
        user: existingComment.user,
        comment: existingComment.comment,
        createdAt: existingComment.createdAt,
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


const deleteComment = async (req, res) => {
  try {
    const deletedComment = await Comment.findByIdAndDelete(req.params.id);

    if (!deletedComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully",
      data: {
        deletedComment: {
          id: deletedComment._id,
          postId: deletedComment.postId,
          user: deletedComment.user
        }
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
  addComment,
  getAllComments,
  updateComment,
  deleteComment
};
