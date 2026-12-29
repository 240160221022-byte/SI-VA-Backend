// @ts-nocheck
import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";
const API = `${BASE_URL}/api/buku`;

type JsonObject = Record<string, any>;

async function readJson(response: Response): Promise<JsonObject> {
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text) as JsonObject;
  } catch {
    return { raw: text };
  }
}

function extractList(body: JsonObject): JsonObject[] {
  if (Array.isArray(body)) return body;
  if (Array.isArray(body.data)) return body.data;
  if (Array.isArray(body.buku)) return body.buku;
  if (Array.isArray(body.data?.buku)) return body.data.buku;
  if (Array.isArray(body.data?.items)) return body.data.items;
  return [];
}

function extractId(body: JsonObject): string | number | undefined {
  return body.id ?? body.data?.id ?? body.buku?.id ?? body.data?.buku?.id;
}

async function createBook(judul: string, stok = 1) {
  // Sesuaikan field lain (misalnya penulis/penerbit) jika diwajibkan
  // oleh validasi pada project contoh dosen.
  const response = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ judul, stok }),
  });
  const body = await readJson(response);
  assert.ok(
    response.status === 200 || response.status === 201,
    `Gagal membuat data uji. HTTP ${response.status}: ${JSON.stringify(body)}`
  );

  const id = extractId(body);
  assert.ok(id !== undefined, "Response POST harus menyediakan ID buku.");
  return id!;
}

describe("Latihan Individu Pertemuan 13 — API Buku", () => {
  let deleteTargetId: string | number;
  let caseTitle: string;
  let caseTitleId: string | number;
  let zeroStockTitle: string;
  let zeroStockId: string | number;

  before(async () => {
    const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

    deleteTargetId = await createBook(`Buku Hapus ${suffix}`, 2);

    caseTitle = `Laskar Pelangi ${suffix}`;
    caseTitleId = await createBook(caseTitle, 3);

    zeroStockTitle = `Buku Stok Nol ${suffix}`;
    zeroStockId = await createBook(zeroStockTitle, 0);
  });

  it("1. DELETE buku yang tersedia menghasilkan 204", async () => {
    const response = await fetch(`${API}/${deleteTargetId}`, {
      method: "DELETE",
    });

    assert.equal(response.status, 204);
    assert.equal(await response.text(), "");
  });

  it("2. DELETE ID yang tidak tersedia menghasilkan 404 dan kode NOT_FOUND", async () => {
    const response = await fetch(`${API}/999999999`, {
      method: "DELETE",
    });
    const body = await readJson(response);

    assert.equal(response.status, 404);
    assert.equal(body.code, "NOT_FOUND");
  });

  it("3. Filter judul tidak membedakan huruf besar dan kecil", async () => {
    const variants = [
      caseTitle,
      caseTitle.toLowerCase(),
      caseTitle.toUpperCase(),
    ];

    const resultSets: JsonObject[][] = [];

    for (const keyword of variants) {
      const url = new URL(API);
      url.searchParams.set("judul", keyword);

      const response = await fetch(url);
      assert.equal(response.status, 200, `Filter gagal untuk "${keyword}"`);

      const body = await readJson(response);
      const rows = extractList(body);

      assert.ok(
        rows.some((item) => String(item.id) === String(caseTitleId)),
        `Buku tidak ditemukan untuk variasi judul "${keyword}". Periksa nama query filter dan bentuk response API.`
      );

      resultSets.push(rows);
    }

    for (let i = 1; i < resultSets.length; i += 1) {
      const ids = (rows: JsonObject[]) =>
        rows.map((item) => String(item.id)).sort();
      assert.deepEqual(ids(resultSets[i]), ids(resultSets[0]));
    }
  });

  it("4. Conflict diperiksa menggunakan code, bukan teks message", async () => {
    // Mengirim duplikat dari judul yang sudah dibuat. Sesuaikan jika aturan
    // conflict pada API menggunakan field unik selain judul.
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: caseTitle, stok: 1 }),
    });
    const body = await readJson(response);

    assert.equal(response.status, 409);
    assert.equal(body.code, "CONFLICT");
    // Sengaja tidak memeriksa body.message agar perubahan redaksi pesan
    // tidak membuat test gagal.
  });

  it("5. Judul sepanjang 101 karakter ditolak dengan 400", async () => {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ judul: "A".repeat(101), stok: 1 }),
    });

    assert.equal(response.status, 400);
  });

  it("6. Stok nol diterima karena aturan yang benar adalah stok >= 0", async () => {
    const response = await fetch(`${API}/${zeroStockId}`);
    const body = await readJson(response);

    assert.equal(response.status, 200);
    const item = body.data ?? body.buku ?? body;
    assert.equal(Number(item.stok), 0);
    assert.equal(item.judul, zeroStockTitle);
  });

  after(async () => {
    // Bersihkan data uji agar npm test dapat dijalankan berulang kali.
    for (const id of [caseTitleId, zeroStockId]) {
      if (id === undefined) continue;
      await fetch(`${API}/${id}`, { method: "DELETE" }).catch(() => undefined);
    }
  });
});

