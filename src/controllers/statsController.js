const Post = require("../models/Post");
const Comment = require("../models/Comment");

const mongoose = require("mongoose");
const os = require("os");

const getStats = async (req, res) => {
  try {
    const totalPosts = await Post.countDocuments();

    const publishedPosts = await Post.countDocuments({
      published: true
    });

    const draftPosts = await Post.countDocuments({
      published: false
    });

    const totalComments = await Comment.countDocuments();

    const topAuthors = await Post.aggregate([
      {
        $group: {
          _id: "$author",
          postCount: { $sum: 1 }
        }
      },
      {
        $sort: { postCount: -1 }
      },
      {
        $project: {
          _id: 0,
          author: "$_id",
          postCount: 1
        }
      }
    ]);

    const commentsPerPost = totalPosts > 0
      ? Number((totalComments / totalPosts).toFixed(2))
      : 0;

    const latestPost = await Post.findOne()
      .sort({ updatedAt: -1, createdAt: -1 })
      .select("updatedAt createdAt")
      .lean();

    const latestComment = await Comment.findOne()
      .sort({ updatedAt: -1, createdAt: -1 })
      .select("updatedAt createdAt")
      .lean();

    const activityDates = [
      latestPost?.updatedAt || latestPost?.createdAt,
      latestComment?.updatedAt || latestComment?.createdAt
    ].filter(Boolean);

    const recentActivity = activityDates.length
      ? activityDates.map(date => new Date(date))
          .sort((a, b) => b - a)[0]
          .toISOString()
          .split("T")[0]
      : null;

    return res.status(200).json({
      success: true,
      message: "Blog statistics retrieved",
      data: {
        totalPosts,
        publishedPosts,
        draftPosts,
        totalComments,
        topAuthors,
        commentsPerPost,
        recentActivity
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
      code: "INTERNAL_ERROR"
    });
  }
};

const healthCheck = (req, res) => {
  try {
    const uptimeInSeconds = process.uptime();
    const days = Math.floor(uptimeInSeconds / 86400);

    const memoryUsage = Math.round(
      (1 - os.freemem() / os.totalmem()) * 100
    );

    const database =
      mongoose.connection.readyState === 1
        ? "Connected"
        : "Disconnected";

    return res.status(200).json({
      success: true,
      message: "API is healthy",
      data: {
        status: "OK",
        timestamp: new Date().toISOString(),
        version: "1.0.0",
        uptime: `${days} days`,
        database,
        memoryUsage: `${memoryUsage}%`
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Health check failed",
      error: error.message
    });
  }
};

module.exports = { getStats, healthCheck }; 