---
title: Log Percakapan — Campus Thrift
project: Campus Thrift (Tugas Pemrograman Web)
stack: Next.js 16 · TypeScript · Prisma 6 · PostgreSQL 16 · Tailwind v4
status: selesai (paket 1–4 + verifikasi email OTP + email bebas/Resend + admin hapus akun + trust minimal)
updated: 2026-12-18
tags:
  - campus-thrift
  - tugas-kuliah
  - nextjs
  - prisma
  - log
  - verifikasi-email
---

# Log Percakapan — Campus Thrift

Catatan ini merangkum seluruh percakapan pengerjaan proyek, termasuk keputusan, error yang pernah muncul, dan hasil akhirnya. Untuk panduan teknis lihat [[README]].

## Ringkasan proyek

Marketplace barter & jual-beli barang bekas khusus mahasiswa **Universitas Gunadarma** (buku diktat, alat praktikum, barang kosan). Registrasi memakai email apa saja + verifikasi OTP; status mahasiswa diklaim lewat NPM/fakultas/kampus.

Fitur: auth mahasiswa, upload multi-gambar, katalog + filter, wishlist, negosiasi berjenjang (tawar/terima/tolak/counter/cancel), stok otomatis `AVAILABLE → BOOKED → SOLD`, chat per thread, notifikasi in-app, dashboard penjual, panel admin.

## Kronologi percakapan

### 1. Pembangunan awal + audit
- Aplikasi full-stack dibangun dan diverifikasi; seluruh aturan tawaran lolos.
- Audit menemukan race condition stok pada accept. **Sudah diperbaiki** dengan `prisma.$transaction` + `product.updateMany({ where: { id, status: "AVAILABLE" } })`, sehingga dari dua accept paralel hanya satu yang menang.
- Temuan audit lain yang sudah dibereskan sebelumnya: validasi, alur stok, dsb.

### 2. Redesign mengikuti referensi
- UI diubah mengikuti referensi marketplace: aksen ungu, pill filter, sidebar filter, kartu produk putih, kartu unggulan ungu.
- Design token & utility di `src/app/globals.css` (`.app-canvas`, `.app-shell`, `.pill`, `.filter-card`, `.category-pill`, `.nav-link`, `.product-card`).
- `sidebar-filter.tsx` dibuat; `site-header.tsx`, `product-card.tsx`, dan halaman katalog ditulis ulang.
- Percobaan memakai foto produk asli **dibatalkan oleh user**; gambar kembali ke `/seed/*.svg` dan direktori `public/seed/real/` dihapus.

### 3. Bug: halaman error Prisma
- Gejala: `PrismaClientInitializationError ... Can't reach database server at localhost:55432`.
- Penyebab: **Docker Desktop tidak berjalan**, container `campus-thrift-db` mati.
- Perbaikan: nyalakan Docker Desktop + container, database naik `healthy`, homepage kembali 200.
- Pelajaran: error ini hampir selalu masalah Docker, bukan bug aplikasi.

### 4. Hapus "Top item" & tombol WhatsApp
- Badge "Top item" dihapus dari kartu produk (markup, import `Sparkles`, variabel `isTop`).
- Tombol WhatsApp dihapus dari detail produk dan thread tawaran yang sudah deal.
- Query `whatsapp`/`acceptedOffer` yang tidak terpakai dibersihkan.
- Field nomor WhatsApp di form daftar/profil **tetap ada** (data kontak, bukan tombol chat).
- `eslint` dan `tsc --noEmit` bersih; halaman diverifikasi tidak memuat "Top item"/"WhatsApp".

### 5. Saran perbaikan → memilih Paket 1–4
User memberi 9 saran (race condition, verifikasi email, magic bytes + EXIF, auto-expire, unit test, chat pagination/SSE, fitur trust, Redis rate limit, dokumentasi). Penilaian:

| Saran | Keputusan |
|---|---|
| Race condition stok | Sudah selesai sebelumnya |
| Verifikasi email (OTP/link) | **Ditunda** — butuh layanan email |
| Magic bytes + EXIF | **Dikerjakan** (magic bytes; `sharp` ditunda) |
| Auto-expire tawaran | **Dikerjakan** |
| Unit test Vitest | Diganti perluasan `npm run check` |
| Cursor pagination / SSE chat | **Ditunda** |
| Fitur trust (lapor/blokir/rating) | **Ditunda** (scope creep) |
| Upstash Redis | **Ditunda** (baru relevan saat multi-instance) |
| ERD + screenshot + keputusan desain | **Dikerjakan di README** |

User memilih **Paket 1–4 (Rekomendasi)**.

### 6. README untuk agent lain
`README.md` ditulis ulang menjadi panduan onboarding agent:
- Quick start lengkap (Docker Desktop wajib, `npm.cmd` di Windows).
- Akun demo, perintah, peta file, konvensi kode.
- ERD Mermaid (User, Campus, Category, Product, ProductImage, Wishlist, Offer, ChatMessage, Notification, Session).
- Bagian **"Keputusan desain"** (hash token vs JWT, transaksi atomik, expiry, magic bytes, rate limit, chat, gambar, integer rupiah, verifikasi email).
- Batasan teknis & checklist screenshot untuk laporan.

### 7. Implementasi Paket 1–4

**Paket 1 — Magic bytes upload**
- Baru: `src/lib/image-signature.ts` → `detectImageType(buffer)` mengecek JPEG (`FF D8 FF`), PNG (`89 50 4E 47 0D 0A 1A 0A`), WEBP (`RIFF....WEBP`).
- `src/app/api/upload/route.ts`: tolak file jika tipe tidak terdeteksi atau tidak cocok dengan `Content-Type`; ekstensi file dari hasil deteksi.

**Paket 2 — Auto-expire tawaran**
- Schema: `OfferStatus.EXPIRED`, `Offer.expiresAt DateTime`, index `[status, expiresAt]`.
- TTL 7 hari (`OFFER_TTL_MS`, `offerExpiresAt()`) saat tawar & counter-offer.
- `expireStaleOffers()` menutup PENDING kedaluwarsa secara lazy saat daftar/thread/produk dibuka.
- Guard di accept/reject/cancel/counter dengan pesan "Tawaran sudah kedaluwarsa."
- Label & gaya `EXPIRED` di `constants.ts`; info "Berlaku sampai …" di panel aksi.
- `scripts/expire-offers.mjs` + `npm run offers:expire` untuk cron manual.

**Paket 3 — `npm run check` diperluas**
- Fixture seed baru: `offer-jaslab-bagas` & `offer-jaslab-nadia` (dua PENDING di produk sama), `offer-panci-cancel` (uji cancel), `offer-helm-expired` (kedaluwarsa).
- Skenario diuji: upload palsu ditolak & upload valid diterima, expiry, accept oleh pengaju/orang luar ditolak, accept normal, replay ditolak, counter membuat `parentOfferId` dan sumber jadi `COUNTERED`, cancel hanya oleh pengaju, dua accept paralel → tepat satu `ACCEPTED`, produk `BOOKED`.
- Form counter dibuat selalu dirender (disembunyikan) agar tetap berfungsi tanpa JS dan bisa diuji via HTTP.

**Paket 4 — Dokumentasi**
- ERD Mermaid manual (tanpa dependency baru), "Keputusan desain", diagram alur dengan `EXPIRED`, checklist screenshot.

### 8. Error saat implementasi & solusinya
- **`db push` gagal**: "Added the required column `expiresAt` ... 6 rows". Solusi: `npm run db:reset` (data demo di-seed ulang).
- **Dev server 500 `Invalid value for argument status. Expected OfferStatus`**: Prisma Client lama masih di-cache dev server. Solusi: restart dev server.
- **Counter test 409 "Server Action unavailable"**: id action diambil dari manifest build lama (`.next/server`). Solusi: baca manifest `.next/dev` saja — lalu diganti pendekatan form biasa.
- **Counter POST 500 `Cannot read properties of undefined (reading 'get')`**: action `useActionState` butuh state sebelumnya. Solusi: render form counter di HTML sehingga React menyertakan field progresif (`$ACTION_REF`, `$ACTION_KEY`).
- **PowerShell `$pid` read-only**: jangan pakai nama `$pid`; pakai `$procId`.

### 9. Verifikasi akhir
- `npm run db:reset` → seed sukses
- `npm run check` → `✓ Semua aturan negosiasi lolos`
- `npx tsc --noEmit` → bersih
- `npm run lint` → bersih
- `npm run build` → sukses
- Dev server jalan di `http://localhost:3000`, homepage 200, DB `Up (healthy)`

### 10. Lanjutan — verifikasi email OTP
- Schema: `User.emailVerifiedAt` + model `VerificationToken` (codeHash, attempts, expiresAt).
- Kode 6 angka dari `randomInt`, disimpan sebagai **hash SHA-256**, berlaku 10 menit, maksimal 5 percobaan.
- Register: user dibuat belum terverifikasi → kode dikirim → redirect `/verifikasi?email=…`.
- Login akun belum verifikasi: kirim kode baru + redirect ke halaman verifikasi (tidak membuat sesi).
- `/verifikasi`: input kode, tombol kirim ulang (rate limited), sukses langsung membuat sesi.
- `src/lib/mailer.ts`: pakai Resend kalau `RESEND_API_KEY` ada; kalau tidak, kode dicetak ke terminal dev (`[verifikasi] Kode untuk …`).
- Seed: semua akun demo ditandai `emailVerifiedAt` terisi.
- `npm run check` menambah skenario verifikasi: user uji + token hash kode `123456` → POST form → user terverifikasi, lalu user uji dihapus.
- Verifikasi: `tsc`, `lint`, `check`, dan `build` semuanya bersih.

### 11. Keputusan — email bebas + OTP Resend
- Alasan: email `@student.gunadarma.ac.id` jarang dibuka (hanya untuk Studentsite), dan Brevo dianggap berbayar.
- `registerSchema` tidak lagi membatasi domain; field NPM/fakultas/prodi/kampus tetap wajib sebagai klaim mahasiswa.
- `ALLOWED_EMAIL_DOMAIN` + `NEXT_PUBLIC_ALLOWED_EMAIL_DOMAIN` dihapus.
- `src/lib/mailer.ts` **tidak diubah** — sudah memakai Resend + fallback log terminal; rencana Brevo dibatalkan.
- Teks UI: "Email aktif", placeholder `nama@gmail.com`, "Cek emailmu", badge "Email terverifikasi".
- Batasan Resend tanpa domain: hanya bisa kirim ke email pemilik akun (403 untuk penerima lain). README menjelaskan cara verifikasi domain.
- `RESEND_API_KEY` sudah diisi user dan divalidasi lewat `GET /domains` (key valid, 0 domain).

### 12. Admin bisa menghapus akun
- Tombol "Hapus akun" di tab Pengguna panel admin, dengan konfirmasi.
- `adminDeleteUserAction`: tolak hapus akun sendiri, lalu `prisma.user.delete` (semua relasi sudah `onDelete: Cascade`), kemudian bersihkan file gambar produk yatim lewat `deleteUploadIfOrphan`.
- `npm run check` menambah skenario: buat user + produk → admin hapus lewat form panel → user dan produk hilang.

### 13. Fitur trust minimal — laporan produk + blokir
- Model `ProductReport` (unik per `productId`+`reporterId`) dan `UserBlock` (unik per `blockerId`+`blockedId`).
- Halaman produk: tombol "Blokir penjual" + form "Laporkan barang" (alasan tetap + catatan opsional).
- Katalog menyembunyikan produk dari pengguna yang terblokir (dua arah); "barang serupa" ikut difilter.
- Detail produk penjual terblokir → 404.
- `createOfferAction` dan `counterOfferAction` menolak pasangan terblokir; `POST /api/offers/[id]/messages` balas 403.
- `/akun` punya daftar blokir + tombol "Buka blokir".
- Panel admin tab **Laporan**: sembunyikan/hapus produk, atau tandai selesai (`resolvedAt`).
- `npm run check` menguji: laporan tersimpan + tampil di admin + bisa diselesaikan, blokir menyembunyikan produk dari katalog dan menolak tawaran baru.
- Checklist screenshot di README diperbarui: klaim "email non-UG ditolak" dihapus, ditambah `/verifikasi`, `/admin?tab=laporan`, dan daftar blokir di `/akun`.

### 14. Ganti foto produk oleh admin + seed tidak menimpa foto
- Admin memang sudah boleh membuka `/produk/<id>/edit` (halaman & action mengizinkan ADMIN); yang kurang hanya jalan pintasnya. Ditambah tombol **Edit** di tab Produk panel admin.
- `prisma/seed.ts` tidak lagi menyinkronkan URL foto pertama ke `/seed/*.svg`. Foto hanya dibuat kalau produk belum punya foto, jadi foto yang diganti owner/admin bertahan setelah `db:seed`, `db:reset`, dan `npm run check`.
- Foto bukan lagi SVG seed: seluruh 10 produk memakai `/uploads/*` hasil unggahan admin. Jangan mengganti file gambar tanpa diminta.
- Verifikasi: URL foto identik sebelum/sesudah `npm run db:seed` dan sesudah `npm run check`; `tsc` & `eslint` bersih; check exit 0.

### 15. design.md v1.3 — UX konsistensi (feedback, dialog, filter, chat, aksesibilitas)
- `design.md` naik ke v1.3: catatan perubahan, aturan `StatusBanner` & `ConfirmButton` (7.10), navigasi/fokus/skip link (7.11), form keyboard mobile (7.8), chat auto-scroll (7.6), filter aktif katalog (8.1), lapor/blokir diselaraskan (7.9), auth tidak lagi "warm paper" (8.5), checklist 13 dicentang + item baru.
- `StatusBanner` jadi komponen klien: token status resmi (bukan emerald/rose Tailwind), `role="alert"`/`status`, tombol tutup. Dipakai di detail produk, login, register, OTP, form tawaran, form produk; banner OTP resend kini juga StatusBanner.
- `ConfirmButton` diganti dari `window.confirm` ke `<dialog>` native: judul pertanyaan, akibat konkret, tombol Batal + label tindakan. Semua pemakaian di admin dan blokir penjual diberi judul/label.
- Skip link "Lewati ke konten utama" + `main#main` di layout utama.
- Katalog: chip filter aktif (q, kategori, kampus, kondisi, harga) bisa dilepas satu per satu + "Reset semua"; URL filter tetap bisa dibagikan.
- Chat: auto-scroll hanya jika di dasar, tombol "Pesan baru di bawah" saat membaca pesan lama, area pesan `role="log"`.
- OTP: tombol kirim ulang punya jeda 30 detik dengan hitung mundur terlihat.
- Verifikasi: `tsc` bersih, `eslint` bersih, `npm run check` lolos, `npm run build` sukses, smoke chip filter + skip link 200. Dev server di-restart di port 3000.

### 16. Katalog 50 produk + gambar placeholder untuk diganti admin
- `prisma/seed.ts`: tambah `additionalProducts` berisi 40 produk (8 buku, 7 alat praktikum, 8 barang kosan, 8 elektronik, 5 fashion, 4 lainnya) dengan id `prod-*` unik. Total 50 produk; 44 AVAILABLE, 2 BOOKED, 4 SOLD.
- Foto 40 produk baru memakai SVG placeholder `/seed/*.svg`; seed hanya membuat foto jika belum ada, jadi penggantian lewat admin tidak tertimpa saat seed/check dijalankan ulang.
- Panel admin tab Produk: `take` dinaikkan 40 → 100 supaya semua 50 produk muncul dan bisa diedit fotonya.
- README (jumlah seed) dan Log diperbarui.
- Verifikasi: `db:seed` → products=50, images=50, foto `prod-kalkulus` tetap `/uploads/...`; katalog default "44 barang ditemukan", `?status=ALL` → 50; `npm run check` lolos; `tsc` & `eslint` bersih.

### 17. Gambar 40 produk baru diambil dari internet
- 40 produk tambahan diganti fotonya dengan gambar internet (Wikimedia Commons + Open Library), diunduh ke `public/uploads/internet-<slug>-sq.jpg` dan dinormalisasi `sharp` ke kanvas 900x900 (contain, latar `#F4F1FA`) agar tidak terpotong di kartu 1:1.
- Foto 10 produk lama (unggahan admin) tidak disentuh.
- Sumber dan atribusi tiap file dicatat di `public/uploads/CREDITS-GAMBAR.md`.
- File sumber lama (non-`-sq`) dihapus; seed tetap tidak menimpa foto yang sudah ada, jadi `npm run check`/`db:seed` aman.
- Verifikasi: `npm run check` lolos; 40 URL `/uploads/internet-*-sq.jpg` ada dan 900x900; halaman `/` memuat gambar baru, file gambar balas 200 `image/jpeg`.

## Keputusan desain penting

- **Sesi**: token acak di-hash di tabel `Session`, bukan JWT — bisa dicabut saat logout; cookie `httpOnly`, `sameSite=lax`, `secure` di production.
- **Accept atomik**: transaksi + klaim stok `updateMany` dengan syarat `AVAILABLE`.
- **Expiry dua lapis**: lazy saat halaman dibuka + guard di setiap aksi; cron opsional via script.
- **Upload**: validasi isi file (magic bytes), bukan `Content-Type`. EXIF belum dibuang (butuh `sharp`).
- **Rate limit**: in-memory 5 percobaan/email/15 menit; pindah Redis kalau multi-instance.
- **Chat**: polling 5 detik, 200 pesan terbaru.
- **Gambar**: disimpan di `public/uploads`; pindah ke Cloudinary/S3 sebelum deploy serverless.
- **Uang**: integer rupiah, tanpa desimal.

## Yang sengaja belum dikerjakan

- Redis/Upstash untuk rate limit.
- Vitest (diganti `npm run check`).
- Cursor pagination / SSE chat.
- Fitur trust lanjutan: rating penjual dan titik COD.
- `sharp` untuk membuang metadata EXIF.

## Perintah & akun

```bash
npm.cmd install
npm.cmd run db:up
npm.cmd run db:push   # atau db:reset
npm.cmd run db:seed
npm.cmd run dev
npm.cmd run check
npm.cmd run offers:expire
```

| Peran | Email | Password |
|---|---|---|
| Mahasiswa | `raka@student.gunadarma.ac.id` | `password123` |
| Mahasiswa | `sinta@student.gunadarma.ac.id` | `password123` |
| Mahasiswa | `bagas@student.gunadarma.ac.id` | `password123` |
| Mahasiswa | `nadia@student.gunadarma.ac.id` | `password123` |
| Admin | `admin@gunadarma.ac.id` | `admin12345` |

## Catatan lingkungan

- Vault Obsidian = folder proyek ini.
- Direktori ini **bukan git repo**; jangan asumsikan bisa `git diff`/commit.
- Windows: gunakan `npm.cmd` karena `npm.ps1` diblokir.
- Docker Desktop harus hidup sebelum dev server.
- Jangan jalankan `npm run build` saat dev server aktif (berebut `.next`).

## Tautan

- [[README]] — panduan teknis & ERD
