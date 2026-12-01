const express = require("express");
const router = express.Router();
const { addComment } = require("../controllers/commentController");

const {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  togglePublish,
  bulkDeletePosts,
  
} = require("../controllers/postController");

router.get("/", getAllPosts);
router.post("/", createPost);
router.post("/:id/comments", addComment);

router.post("/bulk-delete", bulkDeletePosts);


router.get("/:id", getPostById);
router.put("/:id", updatePost);
router.delete("/:id", deletePost);

router.patch("/:id/toggle-publish", togglePublish);

module.exports = router;