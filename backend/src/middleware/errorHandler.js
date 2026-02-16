import { HttpError } from "../errors/httpErrors.js";

export function notFoundHandler(_req, _res, next) {
  next(new HttpError(404, "Route not found", "NOT_FOUND"));
}

export function errorHandler(error, _req, res, _next) {
  const status = error.status || 500;
  const payload = {
    error: {
      code: error.code || "INTERNAL_ERROR",
      message: error.message || "Unexpected server error"
    }
  };

  if (status >= 500) {
    console.error(error);
  }

  res.status(status).json(payload);
}
