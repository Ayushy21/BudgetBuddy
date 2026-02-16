export class HttpError extends Error {
  constructor(status, message, code = "HTTP_ERROR") {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

export class ValidationError extends HttpError {
  constructor(message) {
    super(400, message, "VALIDATION_ERROR");
  }
}

export class ConflictError extends HttpError {
  constructor(message) {
    super(409, message, "CONFLICT_ERROR");
  }
}
