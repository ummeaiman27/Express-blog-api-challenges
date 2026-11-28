const express = require("express");
const router = express.Router();

const {
  addComment,
  getAllComments,
  updateComment,
  deleteComment
} = require("../controllers/commentController");

router.post("/:id/comments", addComment);
router.get("/", getAllComments);
router.put("/:id", updateComment);
router.delete("/:id", deleteComment);

module.exports = router;