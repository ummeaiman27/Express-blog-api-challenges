const express = require("express");
const router = express.Router();

const { getPostsByAuthor } = require("../controllers/authorController");

router.get("/:author/posts", getPostsByAuthor);

module.exports = router;