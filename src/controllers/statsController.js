const posts = require("../data/posts");
const comments = require("../data/comments");

const getStats = (req, res) => {
  const totalPosts = posts.length;

  const publishedPosts = posts.filter(post =>
    post.published === true
  ).length;

  const unpublishedPosts = posts.filter(post =>
    post.published === false
  ).length;

  const totalComments = comments.length;

  res.status(200).json({
    success: true,
    data: {
      totalPosts,
      publishedPosts,
      unpublishedPosts,
      totalComments
    }
  });
};

const healthCheck = (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    timestamp: new Date()
  });
};


module.exports = { getStats, healthCheck };