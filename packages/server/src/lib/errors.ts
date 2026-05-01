export type ErrorCode =
  | 'VALIDATION_FAILED'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'RATE_LIMITED'
  | 'PARSE_FAILED'
  | 'INTERNAL';

export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly details?: unknown;
  constructor(status: number, code: ErrorCode, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Not found') { super(404, 'NOT_FOUND', message); }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') { super(401, 'UNAUTHORIZED', message); }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') { super(403, 'FORBIDDEN', message); }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: unknown) { super(400, 'VALIDATION_FAILED', message, details); }
}

export class ParseError extends AppError {
  constructor(message: string, details?: unknown) { super(400, 'PARSE_FAILED', message, details); }
}

export class RateLimitedError extends AppError {
  constructor(message = 'Too many requests') { super(429, 'RATE_LIMITED', message); }
}
