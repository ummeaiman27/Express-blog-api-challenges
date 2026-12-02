const express = require("express");
const router = express.Router();
const { addComment } = require("../controllers/commentController");
const { searchPosts } = require("../controllers/searchController");

const {
  getAllPosts,
  getPostsByAuthor,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  togglePublish,
  bulkDeletePosts,
  
} = require("../controllers/postController");

router.get("/", getAllPosts);
router.get("/author/:author", getPostsByAuthor);
router.get("/search", searchPosts);
router.post("/", createPost);
router.post("/:id/comments", addComment);

router.post("/bulk-delete", bulkDeletePosts);


router.get("/:id", getPostById);
router.put("/:id", updatePost);
router.delete("/:id", deletePost);

router.patch("/:id/toggle-publish", togglePublish);

module.exports = router;