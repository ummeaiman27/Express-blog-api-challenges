
const express = require("express");
const router = express.Router();

const {
  createPost,
  getAllPosts,
  togglePublish,
  bulkDeletePosts
} = require("../controllers/postController");

router.post("/",  createPost);

router.get("/", getAllPosts);

router.patch("/:id/toggle-publish", togglePublish);

router.post("/bulk-delete", bulkDeletePosts);

module.exports = router;
