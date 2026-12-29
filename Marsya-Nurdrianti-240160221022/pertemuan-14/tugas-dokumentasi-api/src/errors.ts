
export type ErrorCode =
  | "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT" | "DATABASE_ERROR"
  | "UNAUTHORIZED" | "FORBIDDEN" | "PAYLOAD_TOO_LARGE" | "INTERNAL_ERROR";

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: unknown;

  constructor(
    statusCode: number,
    code: ErrorCode,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Data absensi tidak ditemukan") {
    super(404, "NOT_FOUND", message);
    this.name = "NotFoundError";
  }
}
