
const Joi = require("joi");

const updateCommentSchema = Joi.object({
    comment: Joi.string().trim().required().messages({
        "any.required": "Comment text is required",
        "string.empty": "Comment text is required"
    })
});

module.exports = { updateCommentSchema };