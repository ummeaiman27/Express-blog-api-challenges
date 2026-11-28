const express = require("express");
const app = express();

const postRoutes = require("./routes/postRoutes");
const commentRoutes = require("./routes/commentRoutes");
const searchRoutes = require("./routes/searchRoutes");
const authorRoutes = require("./routes/authorRoutes");
const statsRoutes = require("./routes/statsRoutes");
const healthRoutes = require("./routes/healthRoutes");

app.use(express.json());

app.use("/api/posts", postRoutes);
app.use("/api/posts", commentRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/authors", authorRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/health", healthRoutes);

module.exports = app;