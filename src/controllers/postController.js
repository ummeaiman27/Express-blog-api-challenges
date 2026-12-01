
const posts = require("../data/posts");
const comments = require("../data/comments");

const getAllPosts = (req, res) => {
  console.log("NEW MONGOOSE CONTROLLER HIT");
  const publishedPosts = posts.filter(post => post.published === true);
  res.status(200).json(publishedPosts);
};

const getPostById = (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find(post => post.id === id);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const postComments = comments.filter(comment => comment.postId === id);

  res.status(200).json({
    ...post,
    comments: postComments
  });
};

const createPost = (req, res) => {
  const { title, author, content, published } = req.body;

  if (!title || !author || !content) {
    return res.status(400).json({
      message: "Title, author and content are required"
    });
  }

  const newPost = {
    id: posts.length ? Math.max(...posts.map(post => post.id)) + 1 : 1,
    title,
    author,
    content,
    published: published ?? false,
    createdAt: new Date().toISOString().split("T")[0]
  };

  posts.push(newPost);
  res.status(201).json(newPost);
};

const updatePost = (req, res) => {
  const id = Number(req.params.id);
  const post = posts.find(post => post.id === id);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  const { title, content, published } = req.body;

  if (
    title === undefined &&
    content === undefined &&
    published === undefined
  ) {
    return res.status(400).json({ message: "No data provided" });
  }

  if (
    (title !== undefined && (typeof title !== "string" || !title.trim())) ||
    (content !== undefined && (typeof content !== "string" || !content.trim())) ||
    (published !== undefined && typeof published !== "boolean")
  ) {
    return res.status(400).json({ message: "Invalid data" });
  }

  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (published !== undefined) post.published = published;

  res.status(200).json(post);
};

const deletePost = (req, res) => {
  const id = Number(req.params.id);
  const postIndex = posts.findIndex(post => post.id === id);

  if (postIndex === -1) {
    return res.status(404).json({ message: "Post not found" });
  }

  posts.splice(postIndex, 1);

  const remainingComments = comments.filter(
    comment => comment.postId !== id
  );

  comments.splice(0, comments.length, ...remainingComments);

  res.status(200).json({
    message: "Post and its comments deleted successfully"
  });
};

const togglePublish = (req, res) => {
  const postId = Number(req.params.id);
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
  const { postIds } = req.body;

  if (
    !Array.isArray(postIds) ||
    postIds.length === 0 ||
    postIds.some(id => !Number.isInteger(Number(id)) || Number(id) <= 0)
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid post IDs"
    });
  }

  const idsToDelete = postIds.map(Number);

  const deletedPosts = posts.filter(post =>
    idsToDelete.includes(post.id)
  );

  if (
    deletedPosts.length !== new Set(idsToDelete).size
  ) {
    return res.status(400).json({
      success: false,
      message: "One or more post IDs are invalid"
    });
  }

  const deletedPostIds = deletedPosts.map(post => post.id);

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

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  togglePublish,
  bulkDeletePosts
};
