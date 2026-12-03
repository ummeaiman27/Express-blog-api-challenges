
const express = require("express");
const router = express.Router();

const validate = require("../middleware/validate");

const {
  createPostSchema,
  updatePostSchema,
  bulkDeleteSchema
} = require("../validators/postValidation");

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
  bulkDeletePosts
} = require("../controllers/postController");

router.get("/", getAllPosts);
router.get("/author/:author", getPostsByAuthor);
router.get("/search", searchPosts);
router.post("/", validate(createPostSchema, "Title and content are required"),createPost);
router.post("/:id/comments", addComment);

router.post(
  "/bulk-delete",
  validate(bulkDeleteSchema, "Invalid deletion request", {
    success: false,
    message: "Invalid deletion request",
    error: "postIds must be an array of numbers",
    code: "INVALID_IDS"
  }),
  bulkDeletePosts
);


router.get("/:id", getPostById);
router.put("/:id",validate(updatePostSchema, "Invalid update data"),  updatePost
);
router.delete("/:id", deletePost);

router.patch("/:id/toggle-publish", togglePublish);

module.exports = router;