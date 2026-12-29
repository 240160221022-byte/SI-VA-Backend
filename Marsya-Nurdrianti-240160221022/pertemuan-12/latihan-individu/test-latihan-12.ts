
import test from "node:test";
import assert from "node:assert/strict";

const BASE_URL = (process.env.API_BASE_URL ?? "http://localhost:3012").replace(/\/$/, "");
const FORBIDDEN_TEST_URL = process.env.FORBIDDEN_TEST_URL;
const TEST_TOKEN = process.env.TEST_TOKEN;

test("GET /api/buku/:id mengembalikan 404 NOT_FOUND untuk ID yang tidak ada", async () => {
  const response = await fetch(`${BASE_URL}/api/buku/999999`);
  const body = (await response.json()) as {
    success?: boolean;
    code?: string;
    message?: string;
  };

  assert.equal(response.status, 404, "Status harus 404 Not Found");
  assert.equal(body.success, false, "success harus false");
  assert.equal(body.code, "NOT_FOUND", "Kode error harus NOT_FOUND");
  assert.match(body.message ?? "", /buku|resource|tidak ditemukan/i);
});

test("route terbatas menolak user yang tidak memiliki izin dengan 403 FORBIDDEN", async (t) => {
  if (!FORBIDDEN_TEST_URL || !TEST_TOKEN) {
    t.skip("Atur FORBIDDEN_TEST_URL dan TEST_TOKEN sesuai route/akun uji pada project.");
    return;
  }

  const path = FORBIDDEN_TEST_URL.startsWith("/")
    ? FORBIDDEN_TEST_URL
    : `/${FORBIDDEN_TEST_URL}`;

  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${TEST_TOKEN}` },
  });

  const body = (await response.json()) as {
    success?: boolean;
    code?: string;
  };

  assert.equal(response.status, 403, "Status harus 403 Forbidden");
  assert.equal(body.success, false);
  assert.equal(body.code, "FORBIDDEN");
});

/**
 * Unit check sederhana untuk kontrak redaksi.
 * Pastikan logger aplikasi juga diuji dari output log aktual (lihat README);
 * fungsi ini bukan pengganti pengujian terhadap logger project.
 */
test("kontrak redaksi: field password tidak boleh tampil sebagai teks asli", () => {
  const redact = (value: Record<string, unknown>): Record<string, unknown> => {
    const sensitive = new Set(["password", "token", "authorization", "secret", "apikey"]);
    const result: Record<string, unknown> = {};

    for (const [key, item] of Object.entries(value)) {
      result[key] = sensitive.has(key.toLowerCase()) ? "[REDACTED]" : item;
    }

    return result;
  };

  const output = redact({
    email: "mahasiswa@example.com",
    password: "jangan-tampilkan",
  });

  assert.equal(output.email, "mahasiswa@example.com");
  assert.equal(output.password, "[REDACTED]");
  assert.equal(JSON.stringify(output).includes("jangan-tampilkan"), false);
});

console.log(`Menjalankan pengujian terhadap ${BASE_URL}`);
