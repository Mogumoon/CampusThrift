# Campus Thrift — Design System

> Arah visual & UI untuk marketplace barter/jual-beli barang bekas mahasiswa Universitas Gunadarma.
> Dokumen ini menjadi sumber kebenaran untuk token, komponen, layout, dan prinsip interaksi.

**Versi 1.1.** Mockup acuan: https://claude.ai/artifact/Usqk7VG9qxR2K31MLNK6nQ

### Perubahan dari versi 1.0

- Menambah token **soft** (`success-soft`, `warning-soft`, `danger-soft`) dan token **teks status** yang lolos kontras di atas latar soft.
- Menambah `--color-muted-strong` untuk teks kecil di atas `paper-deep` / `cream`.
- Memperjelas aturan **satu primary per layar** (termasuk chat) dan peran `btn-danger` untuk Tolak.
- Menegaskan: **tidak ada aksen warna baru**; semua perhatian lewat token status yang sudah ada.
- Merinci anatomi **Offer Card** dan **timeline** (garis penghubung, state aktif/lampau, countdown, ringkasan status deal).
- Menetapkan rasio foto, spesifikasi chip, ikon wishlist, bottom nav, dan header desktop.
- Menambah daftar layar yang masih perlu didesain (bagian 15).

---

## 1. Positioning

**Campus Thrift** bukan e-commerce generik. Ia adalah marketplace kampus yang menekankan:

- Kepercayaan antar mahasiswa
- Negosiasi yang tercatat dan jelas
- Suasana hangat, rapi, sedikit editorial

**Kesan yang dituju:** katalog thrift store kampus yang terkurasi — bukan Shopee, bukan app startup biru.

**Tagline visual:**
> Barang bekas kampus, nego yang tercatat.

---

## 2. Prinsip Desain

1. **Hangat dulu, modern belakangan** — warna kertas dan ungu Gunadarma lebih diutamakan daripada gradient atau glass.
2. **Negosiasi adalah bintang** — thread tawaran harus paling mudah dibaca dan paling jelas aksinya.
3. **Satu aksi utama per layar** — hindari terlalu banyak tombol primer. Chat tidak boleh punya primary sendiri.
4. **Status selalu berteks** — jangan andalkan warna saja.
5. **Mobile-first, tapi tidak miskin di desktop.**
6. **Bahasa Indonesia yang santai tapi sopan.**
7. **Tanpa aksen warna tambahan** — perhatian diarahkan dengan token status yang sudah ada, bukan warna baru.

---

## 3. Warna

### 3.1 Token resmi

| Token | Hex | Penggunaan |
|---|---|---|
| `--color-paper` | `#F7F2E9` | Latar halaman |
| `--color-paper-deep` | `#EFE7D8` | Latar foto, placeholder, area sekunder |
| `--color-surface` | `#FFFFFF` | Kartu, modal, input |
| `--color-ink` | `#1A1523` | Teks utama |
| `--color-muted` | `#6E6678` | Teks sekunder, meta (di atas `paper` atau `surface`) |
| `--color-muted-strong` | `#5E566B` | Teks sekunder kecil (< 14px) atau di atas `paper-deep` / `cream` |
| `--color-line` | `#E7DED0` | Border, divider |
| `--color-cream` | `#F2ECDF` | Latar lembut, hover ringan |
| `--color-brand` | `#4C2C92` | CTA utama, link aktif, badge penting |
| `--color-brand-dark` | `#2E1A57` | Hover / pressed primary |
| `--color-brand-soft` | `#EDE8F7` | Background chip aktif, hover lembut |
| `--color-success` | `#2F7D4E` | Ikon/garis/border status sukses |
| `--color-success-soft` | `#E3F1E8` | Latar badge sukses |
| `--color-success-text` | `#256A41` | Teks di atas `success-soft` |
| `--color-warning` | `#9A6B12` | Ikon/garis/border status menunggu |
| `--color-warning-soft` | `#F7EBD0` | Latar badge menunggu |
| `--color-warning-text` | `#7A5209` | Teks di atas `warning-soft`, countdown |
| `--color-danger` | `#B42318` | Tolak, hapus, laporan, error |
| `--color-danger-soft` | `#FBE4E1` | Latar badge/alert bahaya |

### 3.2 Aturan warna

- Hanya **satu ungu brand**: `#4C2C92`. Jangan pakai `#5842F4` lagi.
- Tidak ada aksen warna kedua (mis. terracotta). Hal yang perlu perhatian memakai `warning` atau `danger`.
- Background halaman selalu `--color-paper`, bukan putih polos.
- Foto produk idealnya duduk di atas `--color-paper-deep`.
- Status memakai pasangan **latar soft + teks `-text`** (contoh: badge “PENDING” = `warning-soft` + `warning-text`). Warna dasar (`success`, `warning`) dipakai untuk ikon, garis timeline, dan border, bukan untuk teks kecil di atas latar soft.
- Teks di bawah 14px di atas `paper-deep` atau `cream` memakai `muted-strong`.
- Rasio kontras teks minimal 4.5:1; verifikasi ulang dengan alat kontras sebelum token baru ditetapkan.

---

## 4. Tipografi

| Peran | Font | Berat | Catatan |
|---|---|---|---|
| Display / Judul | **Fraunces** | 600–700 | Nama brand, judul halaman, harga besar |
| Body / UI | **Geist Sans** | 400–600 | Paragraf, label, tombol |
| Meta / Status | **Geist Mono** | 500 | Badge, harga kecil, eyebrow, timestamp |

### Skala yang disarankan

- **Display**: 1.75rem – 2.25rem (judul halaman)
- **Title**: 1.25rem – 1.5rem (judul kartu / section)
- **Body**: 0.9375rem – 1rem
- **Caption / Meta**: 0.75rem – 0.8125rem, sering uppercase + tracking lebar

Harga produk menonjol: pakai Fraunces atau angka yang tegas, jangan tertutup elemen lain.

**Batas pemakaian:** Fraunces hanya untuk brand, judul halaman, dan angka harga/nominal. Jangan dipakai untuk body atau label. Eyebrow Geist Mono uppercase maksimal 1–2 per halaman.

---

## 5. Spacing, Radius & Elevasi

| Token | Nilai | Penggunaan |
|---|---|---|
| Radius kartu | `1.25rem` | Product card, offer card, panel |
| Radius kontrol | `9999px` (full) | Tombol, chip, pill |
| Radius input | `0.75rem` | Field form |
| Shadow kartu | sangat halus | `0 1px 2px rgb(26 21 35 / 0.04), 0 4px 12px rgb(26 21 35 / 0.03)` |
| Focus ring | 2px brand | offset 2px, `:focus-visible` |

Spacing mengutamakan kelipatan 4/8. Hindari bayangan tebal atau elevasi berlapis.

**Tekstur (opsional):** noise sangat tipis (opacity 3–4%) pada latar `paper` boleh dipakai untuk kesan kertas. Jangan dipasang di area teks panjang atau di dalam kartu.

---

## 6. Layout & Navigasi

### 6.1 Struktur umum

- **Root**: font, metadata, `lang="id"`
- **Auth layout**: split-screen di desktop (ilustrasi kiri, form kanan); mobile hanya form + header sederhana
- **Main layout**: header sticky + konten + footer + bottom nav (mobile)

### 6.2 Header (desktop & mobile)

- Logo (Fraunces, warna brand)
- Search global
- Tawaran
- Wishlist
- Notifikasi (badge jumlah belum dibaca)
- Tombol **Jual** (primary)
- Menu profil

Di desktop, header selalu tampil di semua halaman utama (termasuk thread tawaran) agar halaman tidak terasa melayang. Di mobile, header ringkas: logo + search; sisanya pindah ke bottom nav.

### 6.3 Bottom navigation (mobile)

| Item | Catatan |
|---|---|
| Jelajah | Tab aktif: ikon + label warna brand |
| Wishlist | — |
| **Jual** | Tombol tengah bulat 56px, filled brand, menonjol ke atas ±24px |
| Tawaran | Badge jika ada pending |
| Toko | Dashboard penjual |

Setiap item punya ikon Lucide (stroke 1.5) + label teks. Tab tidak aktif memakai `muted-strong`. Target sentuh minimal 44px. Admin melihat item tambahan **Admin**.

### 6.4 Grid katalog

- Mobile: 2 kolom
- Tablet: 2–3 kolom
- Desktop: 3 kolom + sidebar filter
- Pagination: 12 item per halaman
- Filter di mobile: **bottom sheet**, bukan blok di atas daftar

---

## 7. Komponen Inti

### 7.1 Product Card

**Isi wajib:**
- Gambar rasio **1:1** di grid katalog (galeri detail produk memakai 4:5), latar `paper-deep` sebagai placeholder
- Status stok (AVAILABLE / BOOKED / SOLD) sebagai badge kecil di pojok foto
- Judul (maks 2 baris)
- Harga (menonjol, Fraunces)
- Chip kampus + kondisi
- Ikon wishlist melayang di pojok kanan atas foto (state aktif: terisi brand)

**Hierarki:** foto → harga → judul → chip meta.

**Gaya:**
- Surface putih di atas paper
- Radius 1.25rem
- Shadow sangat halus
- Hover: naik 2px + border `brand-soft`
- SOLD: foto diredupkan, badge muted

### 7.2 Status Badge

Selalu kombinasi latar soft + teks berwarna + label teks:

| Status | Teks | Latar |
|---|---|---|
| AVAILABLE | `success-text` | `success-soft` |
| BOOKED | `warning-text` | `warning-soft` |
| SOLD | `muted-strong` | `cream` |
| PENDING | `warning-text` | `warning-soft` |
| ACCEPTED | `success-text` | `success-soft` |
| COUNTERED | `brand-dark` | `brand-soft` |
| REJECTED | `danger` | `danger-soft` |
| CANCELLED / EXPIRED | `muted-strong` | `cream` |

Badge memakai Geist Mono 11–12px, uppercase, radius full. Jangan memakai badge solid berteks putih.

### 7.3 Chip

Chip informasi (kampus, kondisi): latar `cream`, teks `muted-strong`, Geist Mono 11px uppercase, radius full. Chip filter aktif: `brand-soft` + teks `brand-dark`; tidak aktif: surface + border `line`.

### 7.4 Tombol

| Varian | Penggunaan |
|---|---|
| `btn-primary` | Aksi utama (Ajukan Tawaran, Terima, Jual) |
| `btn-secondary` | Aksi sekunder (Counter, Wishlist, Kirim chat) |
| `btn-ghost` | Aksi tersier / navigasi |
| `btn-danger` | Tolak, hapus, blokir (teks/outline `danger`) |

Satu layar hanya punya **satu** primary button. Pada halaman thread tawaran, primary adalah **Terima**; tombol **Kirim** di chat memakai `btn-secondary`. Tinggi minimal 44px.

### 7.5 Offer / Negotiation Card

Ini komponen paling penting.

**Timeline:** tiap penawaran adalah satu kartu dalam daftar vertikal, dihubungkan garis tipis (`line`) dengan titik penanda di kiri. Counter-offer menjorok sebagai kelanjutan, sehingga terbaca sebagai anak dari tawaran sebelumnya.

**Isi setiap kartu:**
- Pengaju (pembeli / penjual)
- Nominal harga (Fraunces, besar)
- Badge status
- Waktu
- Pesan opsional
- Selisih terhadap harga asli (mis. “Rp20.000 di bawah harga awal”)

**State:**
| State | Tampilan |
|---|---|
| Aktif (tawaran terakhir) | Border 2px `brand`, titik brand, nominal paling besar, tombol aksi tampil |
| Lampau (COUNTERED/REJECTED/dll.) | Border `line`, nominal `muted-strong`, tanpa tombol aksi |

**Aksi pada tawaran aktif (sesuai peran):**
- Pihak lawan: **Terima** (primary), **Counter** (secondary), **Tolak** (danger)
- Pengaju: **Batalkan** (ghost/danger) dan status “Menunggu balasan”

**Countdown:** “Sisa 2 hari 4 jam”, teks `warning-text`. Saat kurang dari 24 jam, tampil sebagai badge `warning-soft` dan ditebalkan. Setelah lewat, status berubah ke EXPIRED.

**Ringkasan status deal:** di atas timeline, satu baris yang menjelaskan posisi saat ini (mis. “Menunggu balasan Anda”, “Menunggu balasan penjual”, “Disepakati Rp65.000, barang dibooking”).

### 7.6 Chat

- Terpisah secara visual dari kartu tawaran (kolom/tab sendiri)
- Bubble sederhana: pesan lawan di `cream`, pesan sendiri di `brand-soft`
- Perubahan tawaran muncul sebagai pembatas sistem ringan di tengah (“Raka mengajukan Rp65.000”), bukan bubble
- Bukan tempat menampilkan harga resmi
- Polling 5 detik (sudah sesuai arsitektur)
- Tombol kirim memakai `btn-secondary`; chat tidak boleh lebih menonjol dari kartu tawaran
- Desktop: kolom di samping timeline. Mobile: tab di bawah timeline

### 7.7 Empty State

Selalu ada:
- Ilustrasi / ikon yang hangat (bukan generik)
- Judul singkat
- Deskripsi 1 kalimat
- CTA jelas (“Pasang barang pertama”, “Jelajahi katalog”)

Contoh nada: “Belum ada tawaran. Santai, barang bagus pasti dilirik.”

### 7.8 Form & Input

- Label di atas field
- Border line, focus ring brand
- Error message di bawah field (teks danger)
- Upload gambar: preview grid, urutan jelas, max 5

### 7.9 Elemen kepercayaan

Karena tidak ada escrow dan NPM hanya klaim, tampilkan sinyal kepercayaan yang jujur:
- Label “Email terverifikasi” kecil di profil penjual (bukan “mahasiswa terverifikasi”)
- “Aktif sejak” dan jumlah barang terjual di kartu penjual
- Banner tips COD di status deal (“Ketemu di area kampus, cek barang dulu”)
- Lapor/blokir ada di menu titik tiga: tidak mencolok, tapi mudah dijangkau

---

## 8. Halaman Kunci & Hierarki Visual

### 8.1 Katalog (`/`)

Urutan perhatian:
1. Search + filter cepat (kategori pill)
2. Grid produk
3. Info ringkas hasil (jumlah barang, rata-rata harga — opsional)

Filter yang perlu mudah dijangkau: kategori, kampus, kondisi, harga, status stok.

### 8.2 Detail Produk (`/produk/[id]`)

Urutan:
1. Galeri foto
2. Judul + harga + status
3. Chip kampus & kondisi
4. CTA utama: **Ajukan Tawaran** (di mobile: sticky bar bawah berisi harga + tombol)
5. Info penjual (+ sinyal kepercayaan)
6. Deskripsi
7. Barang serupa

### 8.3 Thread Tawaran (`/tawaran/[id]`)

Urutan:
1. Ringkasan produk (thumbnail + judul + harga asli)
2. Ringkasan status deal + countdown
3. Timeline kartu penawaran (paling penting)
4. Aksi nego (menempel pada kartu aktif)
5. Chat di samping (desktop) atau tab di bawah (mobile)

### 8.4 Dashboard Penjual

- Angka penting di atas (AVAILABLE, BOOKED, SOLD, nilai terjual)
- Tawaran yang perlu direspons
- Daftar barang + aksi status

### 8.5 Auth (Login / Register / Verifikasi)

- Tetap warm paper
- Form fokus, jarang elemen dekoratif berlebih
- Desktop boleh ada panel ilustrasi kiri yang mencerminkan kehidupan kampus / thrift

---

## 9. Ikon & Ilustrasi

- Ikon: **Lucide React** (sudah dipakai), stroke 1.5 konsisten
- Hindari ikon yang terlalu “SaaS”
- Ikon-only wajib punya `aria-label`
- Empty state & onboarding: ilustrasi editorial sederhana (line + fill lembut), warna paper + brand soft
- Foto produk demo: boleh SVG seed yang sudah ada; di produksi utamakan foto nyata

---

## 10. Motion & Interaksi

- Transisi pendek (150–250ms)
- Hover kartu: translateY kecil + shadow sedikit lebih jelas
- Tombol primary: perubahan ke `brand-dark` saat pressed
- Jangan pakai animasi menyolok atau parallax
- Loading: skeleton dengan warna cream/paper-deep, bukan spinner saja

---

## 11. Aksesibilitas

- `lang="id"`
- Kontras teks memenuhi 4.5:1 (lihat aturan `muted-strong` dan token `-text`)
- `:focus-visible` selalu terlihat
- Status tidak hanya warna: selalu ada label teks
- Tombol punya label jelas (hindari ikon-only tanpa `aria-label`)
- Touch target minimal 44px di mobile
- Gunakan elemen semantik (`button`, `a`, `input` + `label`), bukan `div` yang diberi klik

---

## 12. Do & Don’t

### Do
- Pakai paper sebagai dasar hampir semua halaman
- Buat harga dan status nego sangat mudah dipindai
- Satu primary action per konteks
- Pakai latar soft + teks `-text` untuk badge status
- Pertahankan bahasa Indonesia yang natural

### Don’t
- Jangan pakai ungu kedua (`#5842F4`)
- Jangan menambah aksen warna baru di luar token
- Jangan buat chat lebih menonjol daripada kartu tawaran
- Jangan pakai badge solid berteks putih
- Jangan pakai gradient mencolok, glassmorphism, atau neon
- Jangan andalkan warna saja untuk status
- Jangan biarkan halaman kosong tanpa CTA

---

## 13. Checklist Implementasi Cepat

- [ ] Satukan semua ungu ke `#4C2C92` dan token resmi
- [ ] Tambahkan token `-soft`, `-text`, dan `muted-strong` ke `globals.css`
- [ ] Pastikan `--color-paper` dipakai sebagai background halaman
- [ ] Product card: foto 1:1 → harga → judul → chip meta, wishlist melayang
- [ ] Badge status memakai latar soft + teks `-text`
- [ ] Offer thread terbaca sebagai timeline kartu (aktif vs lampau), bukan daftar datar
- [ ] Ringkasan status deal dan timer kedaluwarsa terlihat
- [ ] Hanya satu primary per layar (Kirim chat = secondary, Tolak = danger)
- [ ] Bottom nav: ikon + label, tombol Jual menonjol di tengah, state aktif jelas
- [ ] Header desktop tampil di halaman thread tawaran
- [ ] Empty state punya CTA
- [ ] Focus ring dan label form rapi
- [ ] Tidak ada elemen yang hanya bisa dipahami dari warna

---

## 14. Ringkasan Satu Paragraf

Campus Thrift memakai arah **warm editorial marketplace**: latar kertas hangat, ungu Gunadarma sebagai satu-satunya brand color, tipografi Fraunces + Geist, dan hierarki yang menomorsatukan negosiasi. Kartu produk bersih, thread tawaran eksplisit berbentuk timeline, status selalu berteks dengan latar soft, dan navigasi mobile berpusat pada aksi Jual. Tujuannya agar aplikasi terasa seperti milik kampus — terpercaya, hangat, dan mudah dijelaskan — bukan seperti marketplace generik.

---

## 15. Layar yang Masih Perlu Didesain

1. Detail produk (galeri, CTA, sticky bar tawar di mobile)
2. Bottom sheet filter katalog (mobile)
3. Dashboard penjual
4. Thread tawaran versi mobile (timeline + tab chat)
5. Empty state (tawaran, wishlist, katalog kosong)
6. Auth (login, register, verifikasi OTP)