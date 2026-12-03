
const express = require("express");
const router = express.Router();

const { getPostsByAuthor } = require("../controllers/postController");

router.get("/:author/posts", getPostsByAuthor);

module.exports = router;
