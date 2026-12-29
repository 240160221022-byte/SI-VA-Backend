# LATIHAN INDIVIDU — PERTEMUAN 13

## Pengujian Endpoint Buku dan Konsistensi Test

### Identitas Mahasiswa

- **Nama:** Marsya Nurdrianti
- **NIM:** 240160221022
- **Kelas:** SI-VA
- **Mata Kuliah:** Pemrograman Backend Web Framework
- **Lokasi:** `pertemuan-13/latihan-individu/`

--

## 1. Endpoint DELETE `/api/buku/:id`

Endpoint menghapus buku berdasarkan ID.

- Jika data ditemukan dan berhasil dihapus, server mengembalikan **HTTP 204 No Content**.
- Jika ID tidak ditemukan, server mengembalikan **HTTP 404 Not Found** dengan kode error `NOT_FOUND`.
- Penghapusan tidak mengirim body response ketika berhasil.

Perintah uji manual:

```bash
# Hapus buku yang ID-nya tersedia
curl -i -X DELETE http://localhost:3000/api/buku/1

# Hapus ID yang tidak tersedia
curl -i -X DELETE http://localhost:3000/api/buku/999999
```

## 2. Filter judul tidak membedakan huruf besar dan kecil

Pencarian judul seharusnya bersifat *case-insensitive*. Contohnya, pencarian `Laskar Pelangi`, `laskar pelangi`, dan `LASKAR PELANGI` menghasilkan kecocokan yang sama.

Implementasi Prisma yang umum:

```ts
where: {
  judul: {
    contains: keyword,
    mode: "insensitive",
  },
}
```

Dukungan `mode: "insensitive"` bergantung pada provider database. Jika provider yang digunakan tidak mendukungnya, normalisasi huruf dapat dilakukan sesuai database yang dipakai.

## 3. Perubahan teks `conflictError`

Test memeriksa **kode error**, bukan kalimat pesan. Oleh karena itu, perubahan teks pesan pada `conflictError` tidak seharusnya membuat test gagal selama kode stabil, misalnya `CONFLICT`, tetap sama.

Contoh pemeriksaan:

```ts
assert.equal(body.code, "CONFLICT");
```

Hindari mengunci test pada teks pesan seperti:

```ts
assert.equal(body.message, "Data sudah ada");
```

## 4. Judul sepanjang 101 karakter

Judul dengan panjang lebih dari 100 karakter harus ditolak dengan **HTTP 400 Bad Request**. Test mengirim judul sepanjang 101 karakter dan memastikan server menolaknya.

## 5. Pengujian aturan stok

Aturan yang benar untuk latihan ini adalah stok **tidak boleh negatif** (`stok >= 0`). Jika aturan sementara diubah menjadi `stok > 0`, data dengan stok `0` akan ditolak sehingga test stok nol yang sebelumnya lulus menjadi gagal. Setelah pembuktian, kembalikan aturan ke `stok >= 0`.

## 6. Menjalankan test dua kali

Jalankan:

```bash
npm test
npm test
```

Bandingkan jumlah test, jumlah test yang lulus/gagal, dan durasi. Jika test dirancang mandiri dan membersihkan data uji, kedua eksekusi seharusnya memberikan ringkasan yang konsisten.

---

## Cara menjalankan

1. Pastikan server API contoh dosen berjalan pada `http://localhost:3000`.
2. Pastikan endpoint `POST /api/buku`, `GET /api/buku`, dan `DELETE /api/buku/:id` tersedia.
3. Sesuaikan `BASE_URL` bila server berjalan pada alamat/port lain:

   **Windows PowerShell**
   ```powershell
   $env:BASE_URL="http://localhost:3000"
   ```

   **Linux/macOS**
   ```bash
   BASE_URL=http://localhost:3000
   ```

4. Jalankan test:
   ```bash
   node --experimental-strip-types --test test-latihan-13.ts
   ```

Jika project dosen menggunakan script `npm test`, jalankan sesuai script pada `package.json`.

## Ringkasan skenario pengujian

| No. | Skenario | Hasil yang diharapkan |
|---|---|---|
| 1 | DELETE buku yang tersedia | `204 No Content` |
| 2 | DELETE ID yang tidak tersedia | `404 Not Found`, kode `NOT_FOUND` |
| 3 | Filter judul dengan variasi kapitalisasi | Hasil pencarian sama |
| 4 | Pesan `conflictError` diubah | Test tetap memeriksa kode `CONFLICT` |
| 5 | Judul 101 karakter | `400 Bad Request` |
| 6 | Stok `0` pada aturan `stok >= 0` | Diterima; jika sementara `stok > 0`, test harus gagal |
| 7 | `npm test` dijalankan dua kali | Ringkasan konsisten |

