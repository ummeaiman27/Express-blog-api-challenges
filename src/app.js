
const express = require("express");
const app = express();

const postRoutes = require("./routes/postRoutes");
const commentRoutes = require("./routes/commentRoutes");
const statsRoutes = require("./routes/statsRoutes");
const healthRoutes = require("./routes/healthRoutes");
const taskRoutes = require("./routes/taskRoutes");
const searchRoutes = require("./routes/searchRoutes");

app.use(express.json());

app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/health", healthRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/search", searchRoutes);

module.exports = app;
