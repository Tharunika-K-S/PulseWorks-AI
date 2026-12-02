function errorHandler(err, req, res, next) {
  let status = err.statusCode || err.status || 500;
  let message = err.message || "Internal server error";

  if (err.name === "MulterError") {
    status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message = err.code === "LIMIT_FILE_SIZE"
      ? "Image must be 5 MB or smaller"
      : err.message;
  } else if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((item) => item.message).join(", ");
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid resource ID";
  } else if (err.code === 11000) {
    status = 409;
    message = "A record with this value already exists";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON request body";
  }

  if (process.env.NODE_ENV !== "production") {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    message: status >= 500 && process.env.NODE_ENV === "production"
      ? "Something went wrong"
      : message
  });
}

module.exports = errorHandler;
