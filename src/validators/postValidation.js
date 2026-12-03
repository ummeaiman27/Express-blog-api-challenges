
const Joi = require("joi");

const createPostSchema = Joi.object({
  title: Joi.string().trim().required().messages({
    "any.required": "Title is required",
    "string.empty": "Title is required"
  }),
  author: Joi.string().trim().required(),
  content: Joi.string().trim().required().messages({
    "any.required": "Content is required",
    "string.empty": "Content is required"
  }),
  published: Joi.boolean().default(false)
});

const bulkDeleteSchema = Joi.object({
  postIds: Joi.array()
    .items(Joi.number().integer().positive())
    .min(1)
    .required()
    .messages({
      "any.required": "postIds must be an array of numbers",
      "array.base": "postIds must be an array of numbers",
      "array.min": "postIds must be an array of numbers",
      "number.base": "postIds must be an array of numbers",
      "number.integer": "postIds must be an array of numbers",
      "number.positive": "postIds must be an array of numbers"
    })
});


const updatePostSchema = Joi.object({
  title: Joi.string().trim(),
  content: Joi.string().trim(),
  published: Joi.boolean()
}).min(1);

module.exports = {
  createPostSchema,
  updatePostSchema,
  bulkDeleteSchema
};
