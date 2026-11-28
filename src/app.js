const express = require("express");
const app = express();

const postRoutes = require("./routes/postRoutes");

app.use(express.json());

app.use("/api/posts", postRoutes);

module.exports = app;