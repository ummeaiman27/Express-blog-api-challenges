const posts = require("../data/posts");

const getPostsByAuthor = (req, res) => {
  const author = req.params.author;

  const authorPosts = posts.filter(
    post => post.author.toLowerCase() === author.toLowerCase()
  );

  if (authorPosts.length === 0) {
    return res.status(404).json({ message: "No posts found for this author" });
  }

  res.status(200).json(authorPosts);
};

module.exports = { getPostsByAuthor };