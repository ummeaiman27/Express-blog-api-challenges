const comments = require("../data/comments");
const posts = require("../data/posts");

const addComment = (req, res) => {
  const postId = Number(req.params.id);
  const post = posts.find(post => post.id === postId);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const { user, comment } = req.body;

  if (!user || !comment) {
    return res.status(400).json({
      message: "User and comment are required"
    });
  }

  const newComment = {
    id: comments.length
      ? Math.max(...comments.map(c => c.id)) + 1
      : 1,
    postId,
    user,
    comment,
    createdAt: new Date().toISOString().split("T")[0]
  };

  comments.push(newComment);
  res.status(201).json(newComment);
};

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
  const commentId = Number(req.params.id);
  const { comment: updatedText } = req.body;

  const existingComment = comments.find(
    comment => comment.id === commentId
  );

  if (!existingComment) {
    return res.status(404).json({ message: "Comment not found" });
  }

  if (typeof updatedText !== "string" || !updatedText.trim()) {
    return res.status(400).json({ message: "Comment text is required" });
  }

  existingComment.comment = updatedText;

  res.status(200).json({
    success: true,
    message: "Comment updated successfully",
    data: existingComment
  });
};

const deleteComment = (req, res) => {
  const commentId = Number(req.params.id);

  const commentIndex = comments.findIndex(
    comment => comment.id === commentId
  );

  if (commentIndex === -1) {
    return res.status(404).json({ message: "Comment not found" });
  }

  comments.splice(commentIndex, 1);

  res.status(200).json({
    success: true,
    message: "Comment deleted successfully"
  });
};

module.exports = {
  addComment,
  getAllComments,
  updateComment,
  deleteComment
};