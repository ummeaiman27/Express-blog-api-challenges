
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const Counter = require("../models/Counter");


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
const value = req.body;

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

  const value = req.body;
  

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




const togglePublish = async (req, res) => {
  try {
    const postId = Number(req.params.id);

    const post = await Post.findOne({ id: postId });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const previousStatus = post.published;

    post.published = !post.published;
    post.updatedAt = new Date().toISOString().split("T")[0];

    await post.save();

    return res.status(200).json({
      success: true,
      message: "Post publication status updated",
      data: {
        id: post.id,
        title: post.title,
        author: post.author,
        published: post.published,
        previousStatus,
        updatedAt: post.updatedAt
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


const bulkDeletePosts = async (req, res) => {
  try {
    const { postIds } = req.body;

    // Find posts that actually exist
    const existingPosts = await Post.find({
      id: { $in: postIds }
    }).select("id");

    const existingIds = existingPosts.map(post => post.id);

    // Find IDs that were not found
    const failedDeletions = postIds.filter(
      id => !existingIds.includes(id)
    );

    if (existingIds.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Bulk deletion completed",
        data: {
          deletedPosts: 0,
          deletedComments: 0,
          failedDeletions,
          summary: "No matching posts found"
        }
      });
    }

    // Delete posts
    const deletedPostsResult = await Post.deleteMany({
      id: { $in: existingIds }
    });

    // Delete comments related to those posts
    const deletedCommentsResult = await Comment.deleteMany({
      postId: { $in: existingIds }
    });

    return res.status(200).json({
      success: true,
      message: "Bulk deletion completed",
      data: {
        deletedPosts: deletedPostsResult.deletedCount,
        deletedComments: deletedCommentsResult.deletedCount,
        failedDeletions,
        summary: `Successfully deleted ${deletedPostsResult.deletedCount} posts and ${deletedCommentsResult.deletedCount} comments`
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
