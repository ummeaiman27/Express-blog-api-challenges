
const Comment = require("../models/Comments");
const Post = require("../models/posts");

const addComment = async (req, res) => {
  try {
    const { postId, user, comment } = req.body;

    if (!postId || !user || !comment) {
      return res.status(400).json({
        success: false,
        message: "postId, user and comment are required"
      });
    }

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

    const commentsWithPostTitles = comments.map(comment => ({
      ...comment.toObject(),
      postTitle: comment.postId ? comment.postId.title : null
    }));

    res.status(200).json({
      success: true,
      count: commentsWithPostTitles.length,
      data: commentsWithPostTitles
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
    const { comment: updatedText } = req.body;

    if (!updatedText) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required"
      });
    }

    const existingComment = await Comment.findByIdAndUpdate(
      req.params.id,
      { comment: updatedText },
      { new: true, runValidators: true }
    );

    if (!existingComment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Comment updated successfully",
      data: existingComment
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
      message: "Comment deleted successfully"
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
