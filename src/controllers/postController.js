
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Counter = require("../models/Counter");
const Joi = require("joi");


const getAllPosts = async (req, res) => {
  try {
    const publishedPosts = await Post.find({ published: true })
      .select("-_id")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Posts retrieved successfully",
      data: publishedPosts,
      count: publishedPosts.length
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Database connection failed",
      code: "INTERNAL_ERROR"
    });
  }
};
 

const getPostById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const post = await Post.findOne({ id }).select("-_id").lean();

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
        error: `No post found with id ${id}`,
        code: "POST_NOT_FOUND"
      });
    }

    const comments = await Comment.find({ postId: id })
      .select("-_id -postId")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Post retrieved successfully",
      data: {
        ...post,
        comments
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Database connection failed",
      code: "INTERNAL_ERROR"
    });
  }
};

const createPost = async (req, res) => {
  const schema = Joi.object({
    title: Joi.string().trim().required().messages({
      "any.required": "Title is required",
      "string.empty": "Title is required"
    }),
    author: Joi.string().trim().required(),
    content: Joi.string().trim().required().messages({
      "any.required": "Content is required",
      "string.empty": "Content is required"
    }),
    published: Joi.boolean().default(false)
  });

  const { error, value } = schema.validate(req.body, {
    abortEarly: false
  });

  if (error) {
    const details = error.details.map((item) => ({
      field: item.path[0],
      message: item.message
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      error: "Title and content are required",
      code: "VALIDATION_ERROR",
      details
    });
  }

  try {
    const counter = await Counter.findOneAndUpdate(
      { name: "postId" },
      { $inc: { value: 1 } },
      { new: true, upsert: true }
    );

    const newPost = await Post.create({
      id: counter.value,
      title: value.title,
      author: value.author,
      content: value.content,
      published: value.published,
      createdAt: "2024-01-18"
    });

    const postData = newPost.toObject();
    delete postData._id;

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: postData
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Database connection failed",
      code: "INTERNAL_ERROR"
    });
  }
};

const updatePost = async (req, res) => {
  const id = Number(req.params.id);

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "No data provided for update",
      error: "Request body is empty",
      code: "NO_UPDATE_DATA"
    });
  }

  const schema = Joi.object({
    title: Joi.string().trim(),
    content: Joi.string().trim(),
    published: Joi.boolean()
  }).min(1);

  const { error, value } = schema.validate(req.body, {
    abortEarly: false
  });

  if (error) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      error: "Invalid update data",
      code: "VALIDATION_ERROR",
      details: error.details.map(item => ({
        field: item.path[0],
        message: item.message
      }))
    });
  }

  try {
    const updatedPost = await Post.findOneAndUpdate(
      { id },
      { $set: value },
      { returnDocument: "after", runValidators: true }
    ).select("-_id").lean();

    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        message: "Post not found for update",
        error: `Cannot update non-existent post with id ${id}`,
        code: "POST_NOT_FOUND"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: updatedPost
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Database connection failed",
      code: "INTERNAL_ERROR"
    });
  }
};
const deletePost = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const post = await Post.findOne({ id }).lean();

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found for deletion",
        error: `No post found with id ${id}`,
        code: "POST_NOT_FOUND"
      });
    }

    const deletedComments = await Comment.deleteMany({ postId: id });

    await Post.deleteOne({ id });

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
      data: {
        deletedPost: {
          id: post.id,
          title: post.title,
          author: post.author
        },
        deletedComments: deletedComments.deletedCount
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Database connection failed",
      code: "INTERNAL_ERROR"
    });
  }
};

const getPostsByAuthor = async (req, res) => {
  try {
    const author = req.params.author;

    const postsByAuthor = await Post.find({
      author: { $regex: `^${author}$`, $options: "i" }
    })
      .select("-_id")
      .lean();

    if (postsByAuthor.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No posts found for author",
        error: `Author '${author}' has no posts`,
        code: "AUTHOR_NOT_FOUND"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Posts by author retrieved successfully",
      data: postsByAuthor,
      author,
      count: postsByAuthor.length
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Database connection failed",
      code: "INTERNAL_ERROR"
    });
  }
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
  getPostsByAuthor,
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  togglePublish,
  bulkDeletePosts
};
