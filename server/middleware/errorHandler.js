// Central error handler — must have 4 params so Express recognises it
const errorHandler = (err, _req, res, _next) => {
  // Mongoose duplicate key (e.g. unique email or active access index)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    return res.status(409).json({
      error: { message: `Duplicate value for ${field}`, details: [] },
    });
  }

  // Mongoose bad ObjectId cast
  if (err.name === "CastError" && err.kind === "ObjectId") {
    return res.status(400).json({
      error: { message: "Invalid id format", details: [] },
    });
  }

  // Our own ApiError (has a statusCode)
  const status = err.statusCode || 500;
  res.status(status).json({
    error: {
      message: err.message || "Internal server error",
      details: [],
    },
  });
};

export const notFound = (_req, _res, next) => {
  const err = new Error("Route not found");
  err.statusCode = 404;
  next(err);
};

export default errorHandler;
