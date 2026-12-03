
const express = require("express");
const app = express();

const postRoutes = require("./routes/postRoutes");
const commentRoutes = require("./routes/commentRoutes");
const statsRoutes = require("./routes/statsRoutes");
const healthRoutes = require("./routes/healthRoutes");
const searchRoutes = require("./routes/searchRoutes");
const authorRoutes = require("./routes/authorRoutes");

app.use(express.json());

app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/authors", authorRoutes);

module.exports = app;
