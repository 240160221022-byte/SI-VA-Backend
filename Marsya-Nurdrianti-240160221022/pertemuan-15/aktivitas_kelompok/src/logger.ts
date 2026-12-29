const SECRET_KEYS = /password|token|authorization|cookie|secret|api.?key/i;
const REDACTED = "[REDACTED]";

function redact(value: unknown, key = ""): unknown {
  if (SECRET_KEYS.test(key)) return REDACTED;
  if (Array.isArray(value)) return value.map((item) => redact(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redact(v, k)]));
  }
  return value;
}

export function log(level: "info" | "warn" | "error", event: string, fields: Record<string, unknown> = {}) {
  const entry = { timestamp: new Date().toISOString(), level, event, ...redact(fields) as Record<string, unknown> };
  const output = JSON.stringify(entry);
  if (level === "error") console.error(output);
  else if (level === "warn") console.warn(output);
  else if (process.env.LOG_LEVEL !== "silent") console.log(output);
}
