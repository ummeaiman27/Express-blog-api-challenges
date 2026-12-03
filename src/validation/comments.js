const Joi = require("joi");

const commentSchema = Joi.object({
  postId: Joi.string().required(),
  user: Joi.string().required(),
  comment: Joi.string().required(),
  createdAt: Joi.string()
});

module.exports = commentSchema;