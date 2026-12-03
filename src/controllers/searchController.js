
const Post = require("../models/posts");

const searchPosts = async (req, res) => {
  try {
    const { q, author, limit = 10 } = req.query;

    const searchLimit = Math.max(1, parseInt(limit) || 10);

    let filter = {};

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { author: { $regex: q, $options: "i" } },
        { content: { $regex: q, $options: "i" } }
      ];
    }

    if (author) {
      filter.author = { $regex: author, $options: "i" };
    }

    const posts = await Post.find(filter).limit(searchLimit);

    const data = posts.map(post => ({
      id: post._id,
      title: post.title,
      author: post.author,
      content: post.content,
      published: post.published,
      createdAt: post.createdAt,
      matches: {
        title: q ? post.title.toLowerCase().includes(q.toLowerCase()) : false,
        content: q ? post.content.toLowerCase().includes(q.toLowerCase()) : false
      }
    }));

    res.status(200).json({
      success: true,
      message: data.length > 0
        ? "Search completed successfully"
        : "No posts found matching your criteria",
      data,
      searchParams: {
        q: q || null,
        author: author || null,
        limit: searchLimit
      },
      totalResults: data.length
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

module.exports = { searchPosts };
