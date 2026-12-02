const Post = require("../models/Post");

const searchPosts = async (req, res) => {
  try {
    const { q, author } = req.query;
    const limit = Math.max(1, Math.min(Number(req.query.limit) || 10, 100));

    const filter = {};

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { content: { $regex: q, $options: "i" } },
        { author: { $regex: q, $options: "i" } }
      ];
    }

    if (author) {
      filter.author = { $regex: `^${author}$`, $options: "i" };
    }

    const totalResults = await Post.countDocuments(filter);
    const results = await Post.find(filter)
      .select("-_id")
      .limit(limit);

    const data = results.map(post => ({
      ...post.toObject(),
      matches: {
        title: q ? post.title.toLowerCase().includes(q.toLowerCase()) : false,
        content: q ? post.content.toLowerCase().includes(q.toLowerCase()) : false
      }
    }));

    res.status(200).json({
      success: true,
      message: data.length
        ? "Search completed successfully"
        : "No posts found matching your criteria",
      data,
      searchParams: { q: q || null, author: author || null, limit },
      totalResults
    });
  } catch (error) {
    console.log("Search error:", error);
    
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: "Database connection failed",
      code: "INTERNAL_ERROR"
    });
  }
};
module.exports = { searchPosts };