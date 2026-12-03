const validate = (schema, errorMessage, customError = null) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false
    });

    if (error) {
      if (customError) {
        return res.status(400).json(customError);
      }

      const details = error.details.map((item) => ({
        field: item.path[0],
        message: item.message
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        error: errorMessage,
        code: "VALIDATION_ERROR",
        details
      });
    }

    req.body = value;
    next();
  };
};

module.exports = validate;