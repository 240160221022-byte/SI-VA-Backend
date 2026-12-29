# LATIHAN INDIVIDU — PERTEMUAN 12
## Error Handling, Logging, dan Konfigurasi

### Identitas Mahasiswa
- **Nama:** Marsya Nurdrianti
- **NIM:** 240160221022
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Materi:** Error Handling, Logging, dan Konfigurasi
- **Folder:** `Pertemuan-12/Latihan/`

---

## 1. Endpoint GET `/api/buku/:id` dengan AppError NOT_FOUND

Endpoint menerima parameter `id`, mencari data buku, lalu mengembalikan detail buku jika ditemukan. Jika data tidak ada, service melempar `notFoundError` yang merupakan `AppError` dengan status HTTP `404` dan kode `NOT_FOUND`. Error tersebut diteruskan ke error handler terpusat.

**Contoh implementasi pada service:**

```typescript
export const ambilBuku = async (id: number) => {
  const buku = await prisma.buku.findUnique({ where: { id } });

  if (!buku) {
    throw notFoundError(`Buku dengan id ${id} tidak ditemukan`);
  }

  return buku;
};
```

**Contoh handler route/controller:**

```typescript
export const handlerDetailBuku: RequestHandler = async (request, response) => {
  const id = Number(request.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw validationError({ id: "ID harus berupa bilangan bulat positif" });
  }

  const buku = await ambilBuku(id);
  response.status(200).json({
    success: true,
    message: "Detail buku",
    data: buku,
  });
};
```

**Pengujian:**

```bash
curl -i http://localhost:3012/api/buku/999999
```

**Hasil yang diharapkan:**
- Status: `404 Not Found`
- Kode error: `NOT_FOUND`
- Pesan: `Buku dengan id 999999 tidak ditemukan` (atau pesan aman setara dari implementasi).

Contoh response:

```json
{
  "success": false,
  "code": "NOT_FOUND",
  "message": "Buku dengan id 999999 tidak ditemukan",
  "requestId": "id-request"
}
```

Hasil aktual: **[Isi setelah menjalankan curl]**

---

## 2. Menambahkan kode error FORBIDDEN

Kode `FORBIDDEN` digunakan ketika pengguna sudah dikenali tetapi tidak memiliki izin untuk melakukan tindakan. Status HTTP yang digunakan adalah `403 Forbidden`.

Tambahkan `FORBIDDEN` pada union/type kode error di `src/errors/app-error.ts`, lalu buat fungsi pembuatnya:

```typescript
export type KodeError =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FORBIDDEN"
  | "INTERNAL";

export const forbiddenError = (
  pesan = "Anda tidak memiliki izin untuk melakukan tindakan ini",
): AppError => new AppError(pesan, 403, "FORBIDDEN");
```

Pada error handler, pastikan instance `AppError` dipetakan menggunakan `statusCode`, `code`, dan `message` miliknya. Dengan demikian `FORBIDDEN` menghasilkan HTTP `403`, bukan `500`.

Contoh pemakaian pada route yang dibatasi:

```typescript
if (request.user?.role !== "ADMIN") {
  throw forbiddenError();
}
```

Pengujian dilakukan menggunakan akun/token yang valid tetapi tidak memiliki role yang dibutuhkan. Contoh jika endpoint admin pada project bernama `/api/admin`:

```bash
curl -i http://localhost:3012/api/admin \
  -H "Authorization: Bearer TOKEN_MAHASISWA"
```

Hasil yang diharapkan: `403 Forbidden` dengan kode `FORBIDDEN`. Ganti URL dan token sesuai route serta autentikasi yang benar-benar tersedia di project.

Hasil aktual: **[Isi setelah pengujian]**

---

## 3. Perbandingan LOG_LEVEL=debug dan LOG_LEVEL=warn

Logger menggunakan tingkat log berurutan: `debug`, `info`, `warn`, dan `error`. Ketika level minimum diatur menjadi `warn`, hanya log `warn` dan `error` yang ditampilkan. Log `debug` dan `info` tidak ditampilkan.

Jalankan server dalam dua percobaan terpisah:

**Percobaan A — debug**

```bash
LOG_LEVEL=debug npm run dev
```

Pada Windows PowerShell:

```powershell
$env:LOG_LEVEL="debug"
npm run dev
```

**Percobaan B — warn**

```bash
LOG_LEVEL=warn npm run dev
```

Pada Windows PowerShell:

```powershell
$env:LOG_LEVEL="warn"
npm run dev
```

Bandingkan log untuk request yang sama.

| Level | Baris log yang terlihat |
|---|---|
| `debug` | `debug`, `info`, `warn`, dan `error` |
| `warn` | Hanya `warn` dan `error` |

**Baris yang hilang ketika berpindah dari `debug` ke `warn`:** seluruh baris berlevel `debug` dan `info`.

Catatan hasil aktual:
- Log saat `debug`: **[Tempel/salin beberapa baris hasil terminal]**
- Log saat `warn`: **[Tempel/salin beberapa baris hasil terminal]**

---

## 4. Memastikan field password ditulis sebagai [REDACTED]

Logger harus menyamarkan nilai pada field sensitif sebelum menulis JSON. Nama kunci sensitif yang umum antara lain `password`, `token`, `authorization`, `secret`, dan `apiKey` (pencocokan sebaiknya tidak membedakan huruf besar/kecil).

Contoh konteks yang dikirim ke logger:

```typescript
logger.info("percobaan login", {
  email: "mahasiswa@example.com",
  password: "PasswordRahasia123",
});
```

**Hasil log yang benar:**

```json
{
  "level": "info",
  "message": "percobaan login",
  "context": {
    "email": "mahasiswa@example.com",
    "password": "[REDACTED]"
  }
}
```

Nilai password asli tidak boleh muncul pada terminal maupun file log. Pengujian harus memeriksa keluaran logger yang sebenarnya, bukan hanya object sebelum proses redaksi.

Hasil aktual: **[Tempel satu baris log JSON yang sudah menyamarkan password. Jangan menuliskan password asli.]**

---

## 5. Perbedaan uncaughtException dan unhandledRejection

`uncaughtException` terjadi ketika exception tidak tertangani sampai mencapai event loop. Keadaan proses setelah kejadian ini tidak dapat dipastikan karena bug dapat membuat sebagian operasi atau state aplikasi tidak konsisten. Karena itu, proses sebaiknya melakukan pencatatan dan pembersihan sumber daya yang memungkinkan, lalu berhenti. Aplikasi dapat dijalankan kembali oleh process manager.

`unhandledRejection` terjadi ketika Promise ditolak dan belum memiliki handler penanganan. Penolakan Promise masih mungkin ditangani oleh kode melalui `.catch()` atau `try/catch` pada `await`; pada beberapa alur, handler juga dapat dipasang sebelum giliran event loop berikutnya. Karena itu, kejadian ini perlu dicatat dan ditelusuri, tetapi keputusan menghentikan proses bergantung pada kebijakan runtime dan aplikasi. Jika rejection tidak tertangani dan menunjukkan kondisi fatal, proses tetap harus dihentikan secara terkendali.

| Kejadian | Penyebab | Perlakuan |
|---|---|---|
| `uncaughtException` | Exception sinkron tidak tertangani | Log, lakukan cleanup seperlunya, lalu hentikan proses; jangan melanjutkan operasi normal |
| `unhandledRejection` | Promise ditolak tanpa handler | Catat dan evaluasi; pastikan rejection ditangani. Jika fatal/tidak dapat dipulihkan, lakukan shutdown |

Rujukan: dokumentasi resmi Node.js menjelaskan bahwa melanjutkan operasi normal setelah `uncaughtException` tidak aman karena proses dapat berada pada keadaan yang tidak terdefinisi.

---

## 6. Contoh environment salah dan pesan saat proses dimulai

Variabel `PORT` harus berupa bilangan bulat positif. Jika diisi teks atau angka tidak valid, validasi konfigurasi harus menggagalkan startup agar aplikasi tidak berjalan dengan konfigurasi yang keliru.

Contoh nilai salah:

```env
PORT=abc
```

Jalankan server:

**Windows PowerShell:**

```powershell
$env:PORT="abc"
npm run dev
```

**Linux/macOS:**

```bash
PORT=abc npm run dev
```

Dengan validasi seperti pada modul, pesan yang diharapkan:

```text
Error: Konfigurasi PORT harus bilangan bulat positif, diterima "abc"
```

Proses harus berhenti sebelum server membuka port. Pesan persis dapat berbeda mengikuti implementasi `env.ts` project, tetapi harus menyebut variabel yang salah dan aturan nilainya.

Hasil aktual: **[Salin pesan error startup dari terminal]**

---

## Ringkasan Pengujian

| No. | Pengujian | Hasil yang diharapkan | Hasil aktual |
|---|---|---|---|
| 1 | `GET /api/buku/999999` | `404 NOT_FOUND` | Belum diuji |
| 2 | Akses fitur tanpa izin | `403 FORBIDDEN` | Belum diuji |
| 3 | `LOG_LEVEL=debug` dibanding `warn` | Level debug/info tidak muncul pada warn | Belum diuji |
| 4 | Log konteks berisi `password` | Nilai menjadi `[REDACTED]` | Belum diuji |
| 5 | Penanganan kegagalan proses | `uncaughtException` berujung shutdown; rejection dievaluasi/ditangani | Ditinjau secara konsep |
| 6 | `PORT=abc` | Startup gagal dengan pesan konfigurasi | Belum diuji |


## Kesimpulan

Latihan ini menerapkan error handling terpusat dengan `AppError`, pemetaan `NOT_FOUND` dan `FORBIDDEN`, pengaturan level logging, redaksi data sensitif, penanganan kegagalan proses, serta validasi environment saat startup. Pengujian dilakukan untuk memastikan kegagalan menghasilkan status dan kode yang tepat, log tidak membocorkan password, dan konfigurasi yang salah tidak membuat server berjalan dalam keadaan tidak valid.
