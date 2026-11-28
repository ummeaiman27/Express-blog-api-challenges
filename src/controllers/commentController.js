const comments = require("../data/comments");
const posts = require("../data/posts");

const getAllComments = (req, res) => {
  const commentsWithPostTitles = comments.map(comment => {
    const post = posts.find(post => post.id === comment.postId);

    return {
      ...comment,
      postTitle: post ? post.title : null
    };
  });

  res.status(200).json({
    success: true,
    count: commentsWithPostTitles.length,
    data: commentsWithPostTitles
  });
};

const updateComment = (req, res) => {
  const commentId = parseInt(req.params.id);
  const { comment: updatedText } = req.body;

  const existingComment = comments.find(
    comment => comment.id === commentId
  );

  if (!existingComment) {
    return res.status(404).json({
      success: false,
      message: "Comment not found"
    });
  }

  if (!updatedText) {
    return res.status(400).json({
      success: false,
      message: "Comment text is required"
    });
  }

  existingComment.comment = updatedText;

  res.status(200).json({
    success: true,
    message: "Comment updated successfully",
    data: existingComment
  });
};

const deleteComment = (req, res) => {
  const commentId = parseInt(req.params.id);

  const commentIndex = comments.findIndex(
    comment => comment.id === commentId
  );

  if (commentIndex === -1) {
    return res.status(404).json({
      success: false,
      message: "Comment not found"
    });
  }

  comments.splice(commentIndex, 1);

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully"
  });
};

module.exports = { getAllComments, updateComment, deleteComment };