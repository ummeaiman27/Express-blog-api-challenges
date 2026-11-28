const posts = require("../data/posts");
const comments = require("../data/comments");

const getAllPosts = (req, res) => {
  const publishedPosts = posts.filter(post => post.published === true);

  res.status(200).json(publishedPosts);
};

const togglePublish = (req, res) => {
  const postId = parseInt(req.params.id);

  const post = posts.find(post => post.id === postId);

  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found"
    });
  }

  post.published = !post.published;

  res.status(200).json({
    success: true,
    message: "Post publication status updated",
    data: post
  });
};
const bulkDeletePosts = (req, res) => {
  const { ids } = req.body;

  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide an array of post IDs"
    });
  }

  const idsToDelete = ids.map(id => Number(id));

  const deletedPosts = posts.filter(post =>
    idsToDelete.includes(post.id)
  );

  const deletedPostIds = deletedPosts.map(post => post.id);

  // Count comments before deleting them
  const deletedComments = comments.filter(comment =>
    deletedPostIds.includes(comment.postId)
  );

  const remainingPosts = posts.filter(post =>
    !deletedPostIds.includes(post.id)
  );

  const remainingComments = comments.filter(comment =>
    !deletedPostIds.includes(comment.postId)
  );

  posts.splice(0, posts.length, ...remainingPosts);
  comments.splice(0, comments.length, ...remainingComments);

  res.status(200).json({
    success: true,
    message: "Posts and related comments deleted successfully",
    deletedPosts: deletedPosts.length,
    deletedComments: deletedComments.length
  });
};

module.exports = { getAllPosts, togglePublish, bulkDeletePosts };