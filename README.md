# Campus Thrift

Marketplace barter & jual-beli barang bekas khusus mahasiswa **Universitas Gunadarma**.
Buku diktat semester lalu, alat praktikum, sampai peralatan kosan anak tingkat akhir
yang mau pindahan — semua dalam satu kampus.

Tugas Pemrograman Web. Stack: **Next.js 16 (App Router) + TypeScript + Prisma 6 + PostgreSQL 16 + Tailwind v4**.

---

## Untuk agent / developer baru — baca ini dulu

### 1. Prasyarat

- **Node.js 20+**
- **Docker Desktop** harus benar-benar berjalan (bukan hanya terinstal). Ini penyebab
  error paling sering: `PrismaClientInitializationError ... Can't reach database server at localhost:55432`.
- Di Windows PowerShell, `npm.ps1` sering diblokir. **Selalu pakai `npm.cmd`**
  (`npm.cmd run dev`, `npm.cmd run db:seed`, dst).

### 2. Urutan menjalankan (dari nol)

```bash
npm.cmd install
cp .env.example .env          # Windows: copy .env.example .env
npm.cmd run db:up             # nyalakan container Postgres di port 55432
npm.cmd run db:push           # sinkronkan prisma/schema.prisma
npm.cmd run db:seed           # data demo (idempotent, aman diulang)
npm.cmd run dev               # http://localhost:3000
```

Kalau `db:up` gagal dengan pesan `failed to connect to the docker API`, buka
**Docker Desktop** dulu lalu tunggu sampai status engine "running", baru ulangi.

### 3. Akun demo

| Peran | Email | Password |
|---|---|---|
| Mahasiswa (penjual utama) | `raka@student.gunadarma.ac.id` | `password123` |
| Mahasiswa | `sinta@student.gunadarma.ac.id` | `password123` |
| Mahasiswa | `bagas@student.gunadarma.ac.id` | `password123` |
| Mahasiswa | `nadia@student.gunadarma.ac.id` | `password123` |
| Admin | `admin@gunadarma.ac.id` | `admin12345` |

Seed mengisi kampus UG, kategori, 5 user, 50 produk (40 di antaranya placeholder
bergambar SVG seed, siap diganti admin), beberapa tawaran
(pending / counter / accepted / expired), wishlist, chat, dan notifikasi supaya
semua halaman langsung bisa didemokan tanpa input manual. Akun demo sudah
berstatus terverifikasi.

## Verifikasi email

1. Daftar → user dibuat dengan `emailVerifiedAt = null`, kode 6 angka disimpan
   sebagai hash di tabel `VerificationToken` (berlaku 10 menit, maksimal 5 percobaan).
2. Halaman `/verifikasi` menerima kode; kalau benar, user ditandai terverifikasi
   dan langsung dibuatkan sesi.
3. Login dengan akun yang belum terverifikasi akan mengirim kode baru lalu
   mengarahkan ke halaman verifikasi.
4. Registrasi menerima **email apa saja**. NPM/fakultas/prodi/kampus hanya klaim
   mahasiswa, bukan bukti.
5. Tanpa `RESEND_API_KEY`, kode **dicetak ke terminal dev server**:
   `[verifikasi] Kode untuk nama@gmail.com: 123456`.

### Mengaktifkan pengiriman lewat Resend

Isi `.env`:

```env
RESEND_API_KEY="re_..."
MAIL_FROM="Campus Thrift <onboarding@resend.dev>"
```

Tanpa domain terverifikasi, Resend hanya mengirim ke **email pemilik akun Resend**;
penerima lain ditolak 403. Untuk mengirim ke siapa saja, tambahkan domain di
dashboard Resend, pasang record DNS (SPF/DKIM), lalu ganti `MAIL_FROM` ke alamat
di domain itu. Kuota gratis: 100 email/hari, 3.000/bulan.

### 4. Verifikasi sebelum selesai mengerjakan apa pun

```bash
npx.cmd tsc --noEmit       # tipe
npm.cmd run lint           # eslint
npm.cmd run check          # uji aturan negosiasi via HTTP (butuh dev server + DB hidup)
npm.cmd run build          # build production
```

`npm run check` menembak server di `http://localhost:3000` dan **men-seed ulang data
demo di akhir**. Jalankan dev server dulu; kalau port 3000 sudah dipakai server lain,
check akan menembak server itu. Exit code 1 di PowerShell akibat output stderr Prisma
itu normal — lihat baris ringkasan `check-offer-rules` untuk hasil sebenarnya.

Jangan jalankan `npm run build` saat dev server aktif: keduanya berebut folder `.next`.

### 5. Peta file penting

```
prisma/
  schema.prisma               # sumber kebenaran model & enum
  seed.ts                     # data demo + fixture untuk npm run check
src/
  app/
    layout.tsx                # font, metadata, <html>
    globals.css               # design token + utility class (pill, app-shell, product-card, ...)
    (auth)/login, register, verifikasi # halaman tanpa header
    (main)/                   # semua halaman dengan header + bottom nav
      page.tsx                # katalog: sidebar filter, pill kategori, tab status, kartu unggulan
      produk/[id]/            # detail produk + form tawar
      produk/baru, [id]/edit/
      tawaran/                # daftar negosiasi
      tawaran/[id]/           # thread negosiasi + chat
      dashboard/              # dashboard penjual
      wishlist/, notifikasi/, akun/, admin/
    api/upload/route.ts       # upload gambar (login wajib, validasi ukuran + magic bytes)
    api/offers/[id]/messages/ # GET/POST chat thread
  components/                 # UI per domain: auth, produk, tawaran, admin, catalog, ...
  lib/
    prisma.ts                 # singleton PrismaClient
    auth.ts                   # getCurrentUser, requireUser, requireAdmin, sesi, hash password
    validations.ts            # skema Zod (register, login, produk, tawaran, laporan, ...)
    offers.ts                 # getOfferChain, include bersama, aturan expiry
    constants.ts              # label & warna status, kondisi, kategori
    rate-limit.ts             # limiter in-memory login/daftar
    image-signature.ts        # deteksi tipe gambar dari magic bytes
    verification.ts           # buat/cek kode OTP verifikasi email
    mailer.ts                 # kirim email (Resend, fallback log terminal)
    utils.ts                  # formatRupiah, timeAgo, formatDate, cn
  server/actions/             # server action (mutasi): auth, product, offer, wishlist, admin, trust, ...
  proxy.ts                    # proteksi route (pengganti middleware di Next 16)
scripts/
  check-offer-rules.mjs       # uji end-to-end aturan tawaran lewat HTTP
  expire-offers.mjs           # tutup tawaran PENDING yang lewat expiresAt (cron manual)
```

### 6. Konvensi kode

- **Mutasi data selalu lewat server action** di `src/server/actions/*`; jangan taruh
  logika tulis di komponen klien.
- **Validasi input dengan Zod** dari `src/lib/validations.ts` di batas server action.
- **Server action yang mengubah status wajib mengecek ulang kondisi di server**
  (bukan hanya menyembunyikan tombol di UI). Aturan negosiasi ada di
  `src/server/actions/offer.ts` dan helper `src/lib/offers.ts`.
- **UI berbahasa Indonesia**, kode & komentar berbahasa Indonesia/Inggris campur
  mengikuti file sekitarnya. Komentar hanya untuk "kenapa", bukan "apa".
- **Format uang**: `formatRupiah()`; semua nominal disimpan `Int` rupiah (tanpa desimal).
- **Gambar produk seed**: pakai SVG asli di `public/seed/*.svg`. Jangan ganti ke foto
  eksternal — pernah dicoba dan diminta revert.
- **Tailwind**: token warna di `globals.css` (`--color-primary`, `--color-ink`,
  `--color-line`, dst). Pakai utility yang sudah ada (`.pill`, `.filter-card`,
  `.product-card`, `.app-shell`) sebelum membuat class baru.

---

## Fitur

- **Autentikasi email + OTP** — registrasi menerima email apa saja, lalu akun baru
  harus memverifikasi kode OTP 6 angka sebelum bisa masuk. Klaim mahasiswa UG
  berasal dari NPM/fakultas/kampus yang diisi sendiri.
- **Upload multi-gambar** — maksimal 5 foto per produk (JPG/PNG/WEBP, 5MB per file),
  divalidasi dari isi file (magic bytes), bukan hanya `Content-Type` kiriman klien.
- **Katalog & filter** — pencarian, kategori, kampus, kondisi, rentang harga, status stok, urutan.
- **Wishlist** — simpan/lepas barang, tetap tersimpan walau barang sudah terjual.
- **Laporan & blokir** — pengguna bisa melaporkan barang (masuk tab Laporan di panel
  admin) dan memblokir penjual. Produk penjual yang diblokir hilang dari katalog,
  dan tawaran/pesan baru antara keduanya ditolak.
- **Negosiasi berjenjang** — tawar, terima, tolak, counter-offer, batalkan, dengan batas waktu.
- **Manajemen stok otomatis** — `Tersedia → Booked → Sold` mengikuti kesepakatan tawaran.
- **Chat per negosiasi** — diskusi tersimpan dalam satu thread tawaran (polling 5 detik).
- **Notifikasi in-app** — lonceng + badge, halaman notifikasi, tandai dibaca.
- **Dashboard penjual** — statistik stok, nilai terjual, tawaran yang perlu direspons, arsip barang.
- **Panel admin** — moderasi produk, kelola role pengguna, tambah/hapus kategori.

## Alur negosiasi

```
PENDING ──accept──▶ ACCEPTED   → produk BOOKED, tawaran PENDING lain otomatis REJECTED
PENDING ──reject──▶ REJECTED
PENDING ──counter─▶ COUNTERED  → lahir Offer baru (parentOfferId), pihak lain merespons
PENDING ──cancel──▶ CANCELLED  (hanya pengaju)
PENDING ──lewat expiresAt──▶ EXPIRED
ACCEPTED ──penjual tandai sold──▶ produk SOLD
ACCEPTED ──penjual batalkan─────▶ produk AVAILABLE, tawaran ACCEPTED jadi CANCELLED
```

Aturan ini dijaga di server action (`src/server/actions/offer.ts`), bukan hanya di UI.
Penerimaan tawaran berjalan dalam satu transaksi: klaim stok memakai
`updateMany({ where: { id, status: "AVAILABLE" } })` sehingga dari dua penerimaan
paralel hanya satu yang bisa menang.

## Perintah

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server development |
| `npm run build` / `start` | Build & jalankan production |
| `npm run lint` | ESLint |
| `npm run db:up` / `db:down` | Nyalakan / matikan PostgreSQL Docker |
| `npm run db:push` | Sinkronkan schema Prisma ke database |
| `npm run db:seed` | Isi data awal (idempotent) |
| `npm run db:reset` | Reset database + seed ulang |
| `npm run db:studio` | Prisma Studio |
| `npm run check` | Uji aturan negosiasi via HTTP (butuh dev server; seed ulang di akhir) |
| `npm run offers:expire` | Tutup tawaran PENDING yang kedaluwarsa (untuk cron) |

## Database (ERD)

```mermaid
erDiagram
  User ||--o{ Product : "menjual"
  User ||--o{ Offer : "mengajukan (buyer)"
  User ||--o{ Offer : "mengusulkan (proposedBy)"
  User ||--o{ Wishlist : "menyimpan"
  User ||--o{ ChatMessage : "menulis"
  User ||--o{ Notification : "menerima"
  User ||--o{ Session : "login"
  User ||--o{ VerificationToken : "verifikasi email"
  User ||--o{ ProductReport : "melaporkan"
  User ||--o{ UserBlock : "memblokir"
  User }o--o| Campus : "kampus"
  Campus ||--o{ Product : "lokasi"
  Category ||--o{ Product : "klasifikasi"
  Product ||--o{ ProductImage : "foto"
  Product ||--o{ Wishlist : "disimpan"
  Product ||--o{ Offer : "ditawar"
  Product ||--o{ ProductReport : "dilaporkan"
  Offer ||--o{ Offer : "parentOfferId"
  Offer ||--o{ ChatMessage : "thread"

  User {
    string id PK
    string name
    string npm UK
    string email UK
    string passwordHash
    string whatsapp
    enum role "STUDENT|ADMIN"
    string fakultas
    string prodi
    string campusId FK
    datetime emailVerifiedAt
  }
  Campus {
    string id PK
    string name
    string slug UK
  }
  Category {
    string id PK
    string name UK
    string slug UK
    string icon
  }
  Product {
    string id PK
    string sellerId FK
    string categoryId FK
    string campusId FK
    string title
    string description
    int price "rupiah integer"
    enum condition "NEW|LIKE_NEW|GOOD|FAIR"
    enum status "AVAILABLE|BOOKED|SOLD"
    bool isActive
    datetime soldAt
  }
  ProductImage {
    string id PK
    string productId FK
    string url
    int sortOrder
  }
  Wishlist {
    string id PK
    string userId FK
    string productId FK
  }
  Offer {
    string id PK
    string productId FK
    string buyerId FK
    string proposedById FK
    string parentOfferId FK
    int amount
    string message
    enum status "PENDING|ACCEPTED|REJECTED|COUNTERED|CANCELLED|EXPIRED"
    datetime expiresAt
  }
  ChatMessage {
    string id PK
    string offerId FK
    string senderId FK
    string body
  }
  Notification {
    string id PK
    string userId FK
    enum type
    string title
    string body
    string link
    bool isRead
  }
  Session {
    string id PK
    string userId FK
    string tokenHash UK
    datetime expiresAt
  }
  VerificationToken {
    string id PK
    string userId FK
    string codeHash
    int attempts
    datetime expiresAt
  }
  ProductReport {
    string id PK
    string productId FK
    string reporterId FK
    string reason
    string note
    datetime resolvedAt
  }
  UserBlock {
    string id PK
    string blockerId FK
    string blockedId FK
  }
```

## Keputusan desain

Beberapa pilihan sengaja diambil supaya sederhana, aman, dan tetap bisa dijelaskan
saat presentasi.

- **Sesi memakai token acak yang di-hash di tabel `Session`, bukan JWT.** JWT tidak
  bisa dicabut tanpa daftar hitam tambahan, sedangkan marketplace butuh logout yang
  benar-benar mengakhiri sesi. Token asli hanya ada di cookie `httpOnly`; database
  menyimpan hash-nya, jadi bocornya isi DB tidak langsung membocorkan sesi aktif.
  Cookie juga `sameSite=lax` dan `secure` saat production.
- **Password di-hash dengan bcrypt**, bukan disimpan/dienkripsi. Pesan error login
  sengaja umum ("email atau password salah") agar tidak membocorkan email terdaftar.
- **Penerimaan tawaran atomik.** Perubahan status tawaran dan produk dibungkus
  `prisma.$transaction`, dan klaim stok memakai `updateMany` dengan syarat
  `status: AVAILABLE`. Kalau dua pembeli menerima bersamaan, hanya satu transaksi
  yang mengenai baris produk; sisanya gagal dengan pesan "barang tidak tersedia".
- **Tawaran punya batas waktu (`expiresAt`, 7 hari).** Penutupan dilakukan dua lapis:
  *lazy* saat daftar/thread dibuka (satu `updateMany`, tanpa cron), dan *guard* di
  setiap aksi accept/reject/cancel. `scripts/expire-offers.mjs` disediakan untuk
  dijadwalkan cron kalau nanti perlu penutupan tanpa ada yang membuka halaman.
- **Validasi upload dari isi file.** `Content-Type` mudah dipalsukan, jadi server
  membaca magic bytes (JPEG/PNG/WEBP) lewat `src/lib/image-signature.ts` dan memakai
  ekstensi hasil deteksi. Gambar juga diperkecil di browser (sisi terpanjang 1280px,
  WEBP) sebelum dikirim agar hemat bandwidth.
- **Rate limit login/daftar in-memory** (5 percobaan/email/15 menit). Cukup untuk satu
  proses demo. Kalau di-deploy multi-instance (Vercel), pindahkan ke Redis/DB —
  penghitung per-instance tidak akan akurat.
- **Chat polling 5 detik, maksimal 200 pesan terbaru.** Cukup untuk demo dan jauh
  lebih murah daripada memasang WebSocket. Kalau thread jadi panjang, tambahkan
  pagination berbasis cursor lalu SSE.
- **Gambar disimpan di `public/uploads`** agar bisa jalan lokal tanpa layanan pihak
  ketiga. Di Vercel filesystem bersifat sementara, jadi ganti ke Cloudinary/S3
  sebelum deploy production. File yatim dihapus saat produk/foto diganti.
- **Semua uang berupa integer rupiah**, tanpa `Float`/`Decimal`, supaya tidak ada
  pembulatan aneh saat penjumlahan.
- **Verifikasi email memakai OTP 6 angka** yang disimpan sebagai hash (bukan kode
  mentah) dengan masa berlaku 10 menit dan batas 5 percobaan. Email bebas, jadi
  siapa pun bisa daftar; status mahasiswa hanya klaim lewat NPM. Pengiriman memakai
  Resend bila `RESEND_API_KEY` diisi, dan jatuh ke log terminal saat mode dev.
- **Blokir dicek dua arah, penyembunyian satu arah.** Kalau A memblokir B, A tidak
  melihat barang B di katalog, tetapi A tetap melihat barangnya sendiri. Tawaran dan
  chat baru ditolak untuk pasangan mana pun yang terblokir; negosiasi lama tetap
  bisa dibaca. Laporan memakai `@@unique([productId, reporterId])` supaya satu akun
  tidak bisa membanjiri admin dengan laporan yang sama.

## Catatan teknis & batasan yang diketahui

- **Docker Desktop wajib hidup.** Error `PrismaClientInitializationError` hampir
  selalu berarti container `campus-thrift-db` mati, bukan bug aplikasi.
- **Seed bersifat idempotent** (upsert per id). Foto produk **tidak** ditimpa saat seed
  dijalankan ulang, jadi gambar yang sudah diganti lewat halaman edit (owner atau
  admin) tetap bertahan. Beberapa fixture tawaran dipakai langsung oleh
  `npm run check` — ubah id-nya berarti ubah juga script tes.
- **`npm run check` butuh server yang sudah jalan** dan menembak port 3000. Script ini
  menguji: validasi magic bytes upload, verifikasi email OTP, admin menghapus akun,
  laporan produk masuk panel admin, blokir menyembunyikan produk + menolak tawaran,
  accept menolak tawaran lain, counter membuat `parentOfferId`, cancel hanya oleh
  pengaju, dua accept paralel menghasilkan tepat satu pemenang, dan tawaran
  kedaluwarsa ditolak.
- **`proxy.ts` adalah pengganti `middleware.ts`** di Next 16. Jangan menambahkan
  `middleware.ts` terpisah.
- **Direktori ini bukan git repo.** Jangan berasumsi bisa `git diff`/commit; minta
  konfirmasi sebelum menghapus atau menimpa file yang tidak jelas asalnya.

## Checklist screenshot (untuk laporan)

Ambil minimal satu per halaman, login sebagai akun yang sesuai:

- [ ] `/` — katalog + sidebar filter + kartu unggulan ungu
- [ ] `/produk/prod-kalkulus` — detail produk, tombol tawar
- [ ] `/login`, `/register`, dan `/verifikasi` — alur daftar email bebas → OTP
- [ ] `/tawaran` — daftar negosiasi
- [ ] `/tawaran/<id>` — thread tawar + chat + status deal
- [ ] `/dashboard` — statistik & tawaran masuk
- [ ] `/produk/baru` — form upload multi-foto
- [ ] `/wishlist`
- [ ] `/notifikasi`
- [ ] `/admin` — moderasi produk & user
- [ ] `/admin?tab=laporan` — antrean laporan barang (sembunyikan/hapus/selesai)
- [ ] `/akun` — profil + daftar blokir

Ambil di viewport desktop (1280px) dan satu versi mobile (390px) untuk menunjukkan
layout responsif.
