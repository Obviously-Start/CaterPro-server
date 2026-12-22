
export const errorHandler = (err, req, res, next) => {
  console.error("Server Error:", err);

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "This resource already exists.",
    });
  }

  const statusCode = err.status || 500;

  res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error."
        : err.message || "Something went wrong.",
  });
};
