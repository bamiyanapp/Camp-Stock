export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = 400;
    this.code = "VALIDATION";
  }
}

export class NotFoundError extends Error {
  constructor(message, code = "NOT_FOUND") {
    super(message);
    this.name = "NotFoundError";
    this.statusCode = 404;
    this.code = code;
  }
}

export class UnauthorizedError extends Error {
  constructor(message) {
    super(message);
    this.name = "UnauthorizedError";
    this.statusCode = 401;
    this.code = "UNAUTHORIZED";
  }
}

export class ForbiddenError extends Error {
  constructor(message) {
    super(message);
    this.name = "ForbiddenError";
    this.statusCode = 403;
    this.code = "FORBIDDEN";
  }
}
