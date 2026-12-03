
const Joi = require("joi");

const postSchema = Joi.object({
  title: Joi.string().required().messages({
    "string.empty": "Title is required",
    "any.required": "Title is required"
  }),
  author: Joi.string().required().messages({
    "string.empty": "Author is required",
    "any.required": "Author is required"
  }),
  content: Joi.string().required().messages({
    "string.empty": "Content is required",
    "any.required": "Content is required"
  }),
  published: Joi.boolean(),
  createdAt: Joi.string(),
  tags: Joi.array().items(Joi.string())
});

module.exports = postSchema;
