const Joi = require("joi");

const postSchema = Joi.object({
  title: Joi.string().required(),
  author: Joi.string().required(),
  content: Joi.string().required(),
  published: Joi.boolean().required(),
  createdAt: Joi.string(),
  tags: Joi.array().items(Joi.string())
});

module.exports = postSchema;