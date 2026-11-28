const posts = require("../data/posts");

const getAllPosts = (req, res) => {
  const publishedPosts = posts.filter(post => post.published === true);

  res.status(200).json(publishedPosts);
};

module.exports = { getAllPosts };