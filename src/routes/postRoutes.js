
const express = require("express");
const router = express.Router();

const {
  createPost,
  getAllPosts,
  getPostById,
   updatePost,
   addComment,
    deletePost,
  togglePublish,
  bulkDeletePosts
} = require("../controllers/postController");

router.post("/",  createPost);

router.get("/", getAllPosts);

router.get("/:id", getPostById);

router.post("/:id/comments", addComment);

router.put("/:id", updatePost);

router.delete("/:id", deletePost);

router.patch("/:id/toggle-publish", togglePublish);

router.post("/bulk-delete", bulkDeletePosts);

module.exports = router;
