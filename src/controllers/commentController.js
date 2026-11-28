const posts = require("../data/posts");
const comments = require("../data/comments");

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

module.exports = { addComment };