const express = require("express");
const router = express.Router();
const validate = require("../middleware/validate");
const { updateCommentSchema } = require("../validators/commentValidation");


const {

  getAllComments,
  updateComment,
  deleteComment
} = require("../controllers/commentController");


router.get("/", getAllComments);

router.put(
  "/:id",
  validate(updateCommentSchema, "Invalid comment data", {
    success: false,
    message: "Invalid comment data",
    error: "Comment text is required",
    code: "INVALID_COMMENT"
  }),
  updateComment
);

router.delete("/:id", deleteComment);

module.exports = router;