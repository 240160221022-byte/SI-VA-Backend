export type ErrorCode =
  | "VALIDATION_ERROR" | "NOT_FOUND" | "CONFLICT" | "DATABASE_ERROR"
  | "UNAUTHORIZED" | "FORBIDDEN" | "PAYLOAD_TOO_LARGE" | "INTERNAL_ERROR";

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Data absensi tidak ditemukan") {
    super(404, "NOT_FOUND", message);
    this.name = "NotFoundError";
  }
}
