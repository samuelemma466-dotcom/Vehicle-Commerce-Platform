export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: any;

  constructor(message: string, code = "INTERNAL_SERVER_ERROR", statusCode = 500, details?: any) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Authentication required", code = "UNAUTHORIZED") {
    super(message, code, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Insufficient permissions or forbidden resource access", code = "FORBIDDEN") {
    super(message, code, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found", code = "NOT_FOUND") {
    super(message, code, 404);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Validation failed", details?: any) {
    super(message, "VALIDATION_ERROR", 400, details);
  }
}

export class ConflictError extends AppError {
  constructor(message = "Resource conflict or state violation", code = "CONFLICT") {
    super(message, code, 409);
  }
}

export class IntermediaryBypassError extends AppError {
  constructor(message = "Direct communication between buyers and sellers is strictly prohibited") {
    super(message, "INTERMEDIARY_BYPASS_ATTEMPT", 403);
  }
}
