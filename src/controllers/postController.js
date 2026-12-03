
const Post = require("../models/posts");
const Comment = require("../models/Comments");
const postSchema = require("../validation/posts");
const mongoose = require("mongoose");


const createPost = async (req, res) => {
  try {
    const { error } = postSchema.validate(req.body, {
      abortEarly: false
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        error: "Please provide all required fields",
        code: "VALIDATION_ERROR",
        details: error.details.map(detail => ({
          field: detail.path[0],
          message: detail.message
        }))
      });
    }

    const newPost = await Post.create(req.body);

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: {
        id: newPost._id,
        title: newPost.title,
        author: newPost.author,
        content: newPost.content,
        published: newPost.published,
        createdAt: newPost.createdAt
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      code: "INTERNAL_ERROR"
    });
  }
};



const updatePost = async (req, res) => {
  try {
    const { title, content, published } = req.body;

    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No data provided for update",
        error: "Request body is empty",
        code: "NO_UPDATE_DATA"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Post not found for update",
        error: `Cannot update non-existent post with id ${req.params.id}`,
        code: "POST_NOT_FOUND"
      });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      { title, content, published },
      { new: true, runValidators: true }
    );

    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        message: "Post not found for update",
        error: `Cannot update non-existent post with id ${req.params.id}`,
        code: "POST_NOT_FOUND"
      });
    }

    res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: {
        id: updatedPost._id,
        title: updatedPost.title,
        author: updatedPost.author,
        content: updatedPost.content,
        published: updatedPost.published,
        createdAt: updatedPost.createdAt
      }
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Bad request",
      error: error.message,
      code: "VALIDATION_ERROR"
    });
  }
};


const getAllPosts = async (req, res) => {
  try {
    const publishedPosts = await Post.find({ published: true });

    res.status(200).json({
      success: true,
      message: "Posts retrieved successfully",
      data: publishedPosts.map(post => ({
        id: post._id,
        title: post.title,
        author: post.author,
        content: post.content,
        published: post.published,
        createdAt: post.createdAt
      })),
      count: publishedPosts.length
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      code: "INTERNAL_ERROR"
    });
  }
};



const getPostById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
        error: `No post found with id ${req.params.id}`,
        code: "POST_NOT_FOUND"
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
        error: `No post found with id ${req.params.id}`,
        code: "POST_NOT_FOUND"
      });
    }

    const comments = await Comment.find({
      postId: post._id
    });

    res.status(200).json({
      success: true,
      message: "Post retrieved successfully",
      data: {
        id: post._id,
        title: post.title,
        author: post.author,
        content: post.content,
        published: post.published,
        createdAt: post.createdAt,
        comments: comments.map(comment => ({
          id: comment._id,
          user: comment.user,
          comment: comment.comment,
          createdAt: comment.createdAt
        }))
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      code: "INTERNAL_ERROR"
    });
  }
};



const togglePublish = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const previousStatus = post.published;

    post.published = !post.published;
    await post.save();

    res.status(200).json({
      success: true,
      message: "Post publication status updated",
      data: {
        id: post._id,
        title: post.title,
        author: post.author,
        published: post.published,
        previousStatus,
        updatedAt: new Date().toISOString().split("T")[0]
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};



const bulkDeletePosts = async (req, res) => {
  try {
    const { postIds } = req.body;

    if (!Array.isArray(postIds) || postIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid deletion request",
        error: "postIds must be a non-empty array of MongoDB IDs",
        code: "INVALID_IDS"
      });
    }

    const invalidIds = postIds.filter(
      id => !mongoose.Types.ObjectId.isValid(id)
    );

    if (invalidIds.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid deletion request",
        error: "postIds must contain valid MongoDB IDs",
        code: "INVALID_IDS"
      });
    }

    const posts = await Post.find({
      _id: { $in: postIds }
    });

    const foundIds = posts.map(post => post._id);

    const failedDeletions = postIds.filter(
      id => !foundIds.some(foundId => foundId.toString() === id)
    );

    const commentResult = await Comment.deleteMany({
      postId: { $in: foundIds }
    });

    const postResult = await Post.deleteMany({
      _id: { $in: foundIds }
    });

    res.status(200).json({
      success: true,
      message: "Bulk deletion completed",
      data: {
        deletedPosts: postResult.deletedCount,
        deletedComments: commentResult.deletedCount,
        failedDeletions,
        summary: `Successfully deleted ${postResult.deletedCount} posts and ${commentResult.deletedCount} comments`
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const addComment = async (req, res) => {
  try {
    const { user, comment } = req.body;

    if (!user || !comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment data",
        error: "Comment text is required",
        code: "INVALID_COMMENT"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Cannot add comment to non-existent post",
        error: `Post with id ${req.params.id} not found`,
        code: "POST_NOT_FOUND"
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Cannot add comment to non-existent post",
        error: `Post with id ${req.params.id} not found`,
        code: "POST_NOT_FOUND"
      });
    }

    const newComment = await Comment.create({
      postId: post._id,
      user,
      comment,
      createdAt: new Date().toISOString().split("T")[0]
    });

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: {
        id: newComment._id,
        postId: newComment.postId,
        user: newComment.user,
        comment: newComment.comment,
        createdAt: newComment.createdAt
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      code: "INTERNAL_ERROR"
    });
  }
};


const deletePost = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({
        success: false,
        message: "Post not found for deletion",
        error: `No post found with id ${req.params.id}`,
        code: "POST_NOT_FOUND"
      });
    }

    const deletedPost = await Post.findById(req.params.id);

    if (!deletedPost) {
      return res.status(404).json({
        success: false,
        message: "Post not found for deletion",
        error: `No post found with id ${req.params.id}`,
        code: "POST_NOT_FOUND"
      });
    }

    const commentResult = await Comment.deleteMany({
      postId: deletedPost._id
    });

    await Post.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Post deleted successfully",
      data: {
        deletedPost: {
          id: deletedPost._id,
          title: deletedPost.title,
          author: deletedPost.author
        },
        deletedComments: commentResult.deletedCount
      }
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      code: "INTERNAL_ERROR"
    });
  }
};


const getPostsByAuthor = async (req, res) => {
  try {
    const { author } = req.params;

    const posts = await Post.find({
      author: { $regex: `^${author}$`, $options: "i" }
    });

    if (posts.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No posts found for author",
        error: `Author '${author}' has no posts`,
        code: "AUTHOR_NOT_FOUND"
      });
    }

    const data = posts.map(post => ({
      id: post._id,
      title: post.title,
      author: post.author,
      content: post.content,
      published: post.published,
      createdAt: post.createdAt
    }));

    res.status(200).json({
      success: true,
      message: "Posts by author retrieved successfully",
      data,
      author,
      count: data.length
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      code: "INTERNAL_ERROR"
    });
  }
};


module.exports = {
  createPost,
  updatePost,
  getAllPosts,
  getPostById,
  addComment,
  togglePublish,
  bulkDeletePosts,
  deletePost,
  getPostsByAuthor
};
