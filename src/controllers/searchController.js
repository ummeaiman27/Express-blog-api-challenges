const posts = require("../data/posts");

const searchPosts = (req, res) => {
  const { q, author, limit } = req.query;

  let results = posts;

  if (q) {
    results = results.filter(post =>
      post.title.toLowerCase().includes(q.toLowerCase()) ||
      post.content.toLowerCase().includes(q.toLowerCase()) ||
      post.author.toLowerCase().includes(q.toLowerCase())
    );
  }

  if (author) {
    results = results.filter(post =>
      post.author.toLowerCase() === author.toLowerCase()
    );
  }

  if (limit) {
    results = results.slice(0, Number(limit));
  }

  res.status(200).json({
    total: results.length,
    results
  });
};

module.exports = { searchPosts };