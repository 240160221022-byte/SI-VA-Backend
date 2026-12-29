import "dotenv/config";

function readPort(value: string | undefined): number {
  const port = Number(value ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT harus berupa bilangan bulat 1-65535");
  return port;
}

const databaseUrl = process.env.DATABASE_URL ?? "file:./prisma/dev.db";
if (!databaseUrl.startsWith("file:")) throw new Error("DATABASE_URL harus menggunakan koneksi SQLite file:");
const logLevel = process.env.LOG_LEVEL ?? "info";
if (!["info", "warn", "error", "silent"].includes(logLevel)) throw new Error("LOG_LEVEL harus info, warn, error, atau silent");

export const config = { port: readPort(process.env.PORT), databaseUrl, logLevel };
