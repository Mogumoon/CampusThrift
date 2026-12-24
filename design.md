# Campus Thrift — Design System

> Arah visual & UI untuk marketplace barter/jual-beli barang bekas mahasiswa Universitas Gunadarma.
> Dokumen ini menjadi sumber kebenaran untuk token, komponen, layout, dan prinsip interaksi.

**Versi 1.3.** Mockup acuan: https://claude.ai/artifact/Usqk7VG9qxR2K31MLNK6nQ

### Perubahan dari versi 1.2

- Menambah aturan **feedback aksi** (`StatusBanner`): satu komponen untuk sukses/error, memakai token status, `role="alert"`/`status`, dan bisa ditutup. (7.10)
- Menetapkan **dialog konfirmasi** `ConfirmButton` untuk aksi destruktif: judul berupa pertanyaan, pesan menyebut akibat konkret, tombol "Batal" + tombol berlabel tindakan. `window.confirm` tidak dipakai. (7.10)
- Menambah aturan **navigasi & fokus**: skip link "Lewati ke konten utama", `main#main`, dan mempertahankan filter katalog saat kembali dari detail bila memungkinkan. (7.11)
- Menambah aturan **form ramah keyboard mobile** (7.8), **chat auto-scroll** (7.6), dan **chip filter aktif** di katalog (8.1).
- Menyelaraskan teks yang tertinggal dari implementasi: lapor/blokir tidak lagi di menu titik tiga (7.9), latar auth memakai lavender `paper` bukan "warm paper" (8.5), checklist implementasi diperbarui (13).

### Perubahan dari versi 1.1

- Arah visual berubah dari kertas hangat ke **lavender lembut + layout bento**. Nilai `paper`, `paper-deep`, `cream`, dan `line` bergeser ke nuansa lavender; nama token dipertahankan agar kode tidak berubah.
- Menambah token `brand-tint` dan `on-brand-muted` untuk tile aksen dan teks di atas tile ungu.
- Karena kontras: `muted` hanya untuk teks di atas putih; di atas `paper`, `paper-deep`, `cream`, dan untuk teks kecil dipakai `muted-strong`.
- Menambah bagian **6.5 Pola Bento** (grid, varian tile, ukuran, aturan, kapan tidak dipakai) dan radius tile 1.5rem.
- Menghapus tekstur noise kertas; latar lavender datar.
- Memperbarui daftar layar yang belum didesain (bagian 15).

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
- Suasana ramah, rapi, sedikit editorial, tersusun modular (bento)

**Kesan yang dituju:** katalog thrift store kampus yang terkurasi — bukan Shopee, bukan app startup biru.

**Tagline visual:**
> Barang bekas kampus, nego yang tercatat.

---

## 2. Prinsip Desain

1. **Lavender lembut dan ungu Gunadarma dulu** — latar lavender dan ungu brand lebih diutamakan daripada gradient, glass, atau neon.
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
| `--color-paper` | `#E9E4F3` | Latar halaman (lavender; nama token dipertahankan, sebelumnya `#F7F2E9`) |
| `--color-paper-deep` | `#E4DFF0` | Latar foto, placeholder, area sekunder |
| `--color-surface` | `#FFFFFF` | Kartu, modal, input |
| `--color-ink` | `#1A1523` | Teks utama |
| `--color-muted` | `#6E6678` | Teks sekunder di atas `surface` putih saja |
| `--color-muted-strong` | `#5E566B` | Teks sekunder di atas `paper`, `paper-deep`, `cream`, atau teks kecil (< 14px) |
| `--color-line` | `#D9D2E8` | Border, divider |
| `--color-cream` | `#F4F1FA` | Latar lembut, hover ringan |
| `--color-brand` | `#4C2C92` | CTA utama, link aktif, badge penting |
| `--color-brand-dark` | `#2E1A57` | Hover / pressed primary |
| `--color-brand-soft` | `#EDE8F7` | Background chip aktif, hover lembut |
| `--color-brand-tint` | `#D8CDF3` | Tile aksen (mis. Nego aktif); lebih gelap dari `brand-soft` agar terpisah dari latar |
| `--color-on-brand-muted` | `#D9CFF2` | Teks sekunder dan eyebrow di atas tile ungu |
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
- Background halaman selalu `--color-paper` (lavender), bukan putih polos dan bukan krem hangat lama `#F7F2E9`.
- `muted` (`#6E6678`) hanya lolos kontras di atas putih (sekitar 4,4:1 di atas lavender, di bawah 4,5:1), jadi di atas latar berwarna selalu `muted-strong`.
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

**Batas pemakaian:** Fraunces hanya untuk brand, judul halaman, dan angka harga/nominal. Jangan dipakai untuk body atau label. Eyebrow Geist Mono uppercase: satu per tile pada layout bento; maksimal 1–2 per halaman pada layout non-bento.

---

## 5. Spacing, Radius & Elevasi

| Token | Nilai | Penggunaan |
|---|---|---|
| Radius kartu | `1.25rem` | Product card, offer card, panel |
| Radius tile bento | `1.5rem` | Tile pada layout bento |
| Radius kontrol | `9999px` (full) | Tombol, chip, pill |
| Radius input | `0.75rem` | Field form |
| Shadow kartu | sangat halus | `0 1px 2px rgb(26 21 35 / 0.04), 0 4px 12px rgb(26 21 35 / 0.03)` |
| Focus ring | 2px brand | offset 2px, `:focus-visible` |

Spacing mengutamakan kelipatan 4/8. Hindari bayangan tebal atau elevasi berlapis.

**Tekstur:** tidak ada. Latar lavender dibiarkan datar; kesan thrift datang dari foto, tipografi, dan chip.
---

## 6. Layout & Navigasi

### 6.1 Struktur umum

- **Root**: font, metadata, `lang="id"`
- **Auth layout**: split-screen di desktop (panel bento brand di kiri, form di kanan); mobile hanya form + header sederhana
- **Main layout**: header sticky + konten + footer + bottom nav (mobile)
- **Halaman dalam** (dashboard, admin, wishlist, tawaran, notifikasi, akun, form): kontainer `max-w-*` + `px-4 sm:px-6` + `py-8`.
- **Judul halaman**: `.eyebrow` → H1 Fraunces `text-3xl` → satu kalimat deskripsi `text-muted-strong`. Tanpa kotak ikon dekoratif di sisi kanan judul.
- **Statistik**: kartu putih, ikon 32px dalam lingkaran `brand-soft`, angka `text-xl`, label `text-[11px]` `muted-strong`.
- **Tab antar-halaman**: pill tersegmen. Aktif `bg-brand text-white`; nonaktif `bg-surface text-ink ring-1 ring-line`. Jangan campur dengan tab garis bawah.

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
- Desktop: bagian atas memakai pola bento (lihat 6.5); daftar penuh dengan pagination memakai grid biasa 3–4 kolom + filter
- Pagination: 12 item per halaman
- Filter di mobile: **bottom sheet**, bukan blok di atas daftar

### 6.5 Pola Bento

Halaman utama disusun sebagai **tile modular** di atas latar lavender.

**Grid**
- Desktop: 4 kolom, gap 14px, radius tile 1.5rem, padding tile 18–30px.
- Mobile: 2 kolom, gap 10px; hero dan produk unggulan selebar penuh, tile ringkasan berdampingan (tinggi sekitar 112px).

**Ukuran tile:** 1×1, 2×1, 2×2 (dan 2×3 untuk galeri/timeline). Hero dan produk unggulan 2×2; produk kecil 1×1 berbentuk horizontal (foto 140px di kiri).

**Varian tile**

| Varian | Latar | Penggunaan |
|---|---|---|
| Putih | `surface` + border `line` | Default: produk, timeline, chat, daftar |
| Brand | `brand`, teks putih, teks sekunder `on-brand-muted` | Hero, nilai terjual (maks 1 per layar) |
| Brand-tint | `brand-tint` | Aksen ringan, mis. Nego aktif, Terjual |
| Cream | `cream`, tanpa border | Ringkasan angka, tips |
| Warning-soft | `warning-soft` | Status menunggu, countdown, dibooking |

**Aturan**
1. Setiap tile punya satu isi utama (satu angka, satu daftar, atau satu aksi). Tile bukan dekorasi.
2. Maksimal satu tile Brand per layar. Tombol di atas tile Brand berbentuk putih berteks brand dan dihitung sebagai primary layar itu; layar tanpa tile Brand memakai `btn-primary`.
3. Tile Aksi pada halaman negosiasi memuat satu primary (Terima), satu secondary (Counter), dan satu danger (Tolak).
4. Tile Nego aktif harus tersambung ke tawaran `PENDING` milik pengguna; jika kosong, tampilkan empty state dengan CTA.
5. Tile berisi data yang sama tidak diulang di halaman yang sama.

**Pemetaan halaman**
- Katalog: hero, ringkasan stok & kampus, barang terbaru, filter, grid produk.
- Detail produk: galeri, judul + harga, ajukan tawaran, penjual, tips COD, deskripsi, barang serupa.
- Negosiasi: produk, status deal, timeline, aksi, tips COD, chat.
- Dashboard: nilai terjual, jumlah per status, perlu direspons, barang saya, grafik tawaran.

**Kapan tidak memakai bento:** daftar panjang atau berpagination (katalog penuh, daftar tawaran, panel admin, notifikasi) tetap grid/list biasa agar mudah dipindai.

---

## 7. Komponen Inti

### 7.1 Product Card

**Isi wajib:**
- Gambar rasio **1:1** di grid katalog (galeri detail produk memakai 4:5), latar `paper-deep` sebagai placeholder
- Status stok (BOOKED / SOLD) sebagai badge kecil di pojok foto, hanya saat status bukan AVAILABLE
- Judul (maks 2 baris)
- Harga (menonjol, Fraunces)
- Chip kampus + kondisi
- Ikon wishlist melayang di pojok kanan atas foto (state aktif: terisi brand)

**Hierarki:** foto → judul → harga → chip meta.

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

Satu layar hanya punya **satu** primary button. Pada halaman thread tawaran, primary adalah **Terima**; tombol **Kirim** di chat memakai `btn-secondary`. Di atas tile ungu (hero), tombol utama berbentuk putih berteks brand. Tinggi minimal 44px.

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
- Enter mengirim pesan, Shift+Enter menambah baris baru
- Auto-scroll hanya saat pengguna berada di dasar daftar. Jika sedang membaca pesan lama dan ada pesan masuk, tampilkan tombol "Pesan baru di bawah", jangan rebut posisi baca.
- Area pesan memakai `role="log"` dan `aria-label`, bukan live region yang membacakan seluruh riwayat.

### 7.7 Empty State

Selalu ada:
- Ilustrasi / ikon yang hangat (bukan generik)
- Judul singkat
- Deskripsi 1 kalimat
- CTA jelas (“Pasang barang pertama”, “Jelajahi katalog”)
- Untuk wishlist dan tawaran kosong, tampilkan 3 barang tersedia sebagai rekomendasi di bawah empty state

Contoh nada: “Belum ada tawaran. Santai, barang bagus pasti dilirik.”

### 7.8 Form & Input

- Label di atas field
- Border line, focus ring brand
- Error message di bawah field (teks danger), memakai `aria-describedby` bila memungkinkan
- Upload gambar: preview grid, urutan jelas, max 5
- **Keyboard mobile:** nominal/harga, NPM, dan kode OTP memakai `inputMode="numeric"`; WhatsApp `inputMode="tel"`; email `type="email"` + `autoComplete="email"`; password `autoComplete="current-password"`/`"new-password"`; OTP `autoComplete="one-time-code"` + `pattern="\d{6}"` + `maxLength=6`.
- **Tombol submit:** saat proses, label berubah ("Mengirim…", "Memeriksa…") dan tombol `disabled` untuk mencegah kirim ganda.
- **Nilai tidak hilang:** input terkontrol (harga, nominal tawaran) tetap menyimpan isi saat validasi server gagal; hanya field yang error yang diberi pesan.
- Tombol "Kirim ulang kode" OTP memiliki jeda 30 detik setelah berhasil terkirim, dengan hitung mundur terlihat.

### 7.9 Elemen kepercayaan

Karena tidak ada escrow dan NPM hanya klaim, tampilkan sinyal kepercayaan yang jujur:
- Label “Email terverifikasi” kecil di profil penjual (bukan “mahasiswa terverifikasi”)
- “Aktif sejak” dan jumlah barang terjual di kartu penjual
- Banner tips COD di status deal (“Ketemu di area kampus, cek barang dulu”)
- Lapor/blokir berada di kartu penjual pada detail produk, di bawah info penjual: tombol **Blokir penjual** (`btn-danger`) dan form lipat **Laporkan barang**. Tidak dipindah ke menu titik tiga karena implementasi saat ini memakai tombol langsung.
- Blokir selalu lewat dialog konfirmasi yang menjelaskan akibatnya (barang disembunyikan, tawar/chat baru ditolak) dan cara membukanya di `/akun`.

### 7.10 Feedback Aksi & Dialog Konfirmasi

**StatusBanner**
- Satu komponen untuk pesan sukses dan error; sukses memakai `success-soft` + `success-text`, error memakai `danger-soft` + `danger`.
- Error memakai `role="alert"`, sukses `role="status"` agar dibacakan pembaca layar.
- Setiap banner punya tombol tutup berlabel "Tutup pesan"; tidak ada banner yang menempel permanen tanpa cara menutup.
- Pesan singkat, menyebut hasil dan langkah berikutnya. Contoh: "Laporan terkirim. Admin akan meninjau barang ini."

**ConfirmButton (dialog konfirmasi)**
- Aksi destruktif (hapus produk, hapus akun, hapus kategori, blokir penjual) memakai `<dialog>` native, bukan `window.confirm`.
- Struktur: judul pertanyaan ("Hapus produk permanen?"), isi yang menyebut akibat konkret (data apa yang ikut hilang), tombol **Batal** (`btn-secondary`) dan tombol konfirmasi berlabel tindakan ("Hapus permanen", "Blokir penjual"), bukan "OK".
- Escape menutup dialog; fokus awal berada di dalam dialog.

### 7.11 Navigasi, Fokus & Kembali

- Setiap layout utama punya skip link "Lewati ke konten utama" yang muncul saat fokus keyboard, menuju `main#main`.
- Halaman dalam (thread tawaran, form, admin) selalu punya link kembali eksplisit ke daftar induknya (mis. "Semua tawaran", breadcrumb katalog).
- Detail produk menampilkan breadcrumb Beranda → Kategori → Judul; kategori mengarah ke katalog terfilter.
- Katalog menyimpan filter di query string, sehingga tombol Back browser dan link dari detail produk tetap membawa filter yang sama.
- Bottom nav mobile dan sticky CTA detail produk tidak boleh menutupi input chat atau footer; halaman sudah menyediakan padding bawah.
- Fokus keyboard selalu terlihat (`:focus-visible` 2px brand); sheet filter mengurung fokus, bisa ditutup dengan Escape/klik backdrop, dan mengembalikan fokus ke tombol pemicu.

---

## 8. Halaman Kunci & Hierarki Visual

### 8.1 Katalog (`/`)

Urutan perhatian:
1. Search + filter cepat (kategori pill)
2. Grid produk
3. Info ringkas hasil (jumlah barang, rata-rata harga — opsional)

Filter yang perlu mudah dijangkau: kategori, kampus, kondisi, harga, status stok. Filter harga punya tombol cepat `< Rp50rb`, `Rp50rb–150rb`, `> Rp150rb`. Urutan katalog langsung diterapkan saat opsi dipilih, tanpa tombol Terapkan.

**Filter aktif terlihat:** setiap filter yang menyala (kata kunci, kategori, kampus, kondisi, rentang harga) tampil sebagai chip `brand-soft` di bawah tab status, dengan ikon × untuk melepasnya satu per satu. Sediakan "Reset semua" yang membersihkan semua filter, urutan, dan tab status sekaligus. Filter di desktop maupun bottom sheet mobile memakai query string yang sama, sehingga hasil bisa dibagikan dan tombol Back bekerja.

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
4. Aksi nego (menempel pada kartu aktif), didahului catatan panduan singkat 2 baris
5. Chat di samping (desktop) atau tab di bawah (mobile)

### 8.4 Dashboard Penjual

- Angka penting di atas (AVAILABLE, BOOKED, SOLD, nilai terjual)
- Tawaran yang perlu direspons
- Daftar barang + aksi status

### 8.5 Auth (Login / Register / Verifikasi)

- Memakai latar lavender `paper` yang sama dengan halaman utama (bukan krem hangat lama)
- Form fokus, jarang elemen dekoratif berlebih
- Desktop memakai panel kiri ungu brand berisi bento: tile headline putih dan dua tile fitur transparan (Nego langsung, COD di kampus)
- Banner error/sukses memakai `StatusBanner` yang sama dengan halaman utama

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
- Pakai latar lavender (`paper`) sebagai dasar semua halaman; tile putih menjadi pusat perhatian
- Buat harga dan status nego sangat mudah dipindai
- Satu primary action per konteks
- Pakai latar soft + teks `-text` untuk badge status
- Pertahankan bahasa Indonesia yang natural

### Don’t
- Jangan campur krem hangat lama (`#F7F2E9`) dengan lavender dalam satu layar
- Jangan pakai lebih dari satu tile Brand per layar
- Jangan pakai ungu kedua (`#5842F4`)
- Jangan menambah aksen warna baru di luar token
- Jangan buat chat lebih menonjol daripada kartu tawaran
- Jangan pakai badge solid berteks putih
- Jangan pakai gradient mencolok, glassmorphism, atau neon
- Jangan andalkan warna saja untuk status
- Jangan biarkan halaman kosong tanpa CTA

---

## 13. Checklist Implementasi Cepat

- [x] Satukan semua ungu ke `#4C2C92` dan token resmi
- [x] Tambahkan token `-soft`, `-text`, dan `muted-strong` ke `globals.css`
- [x] Update nilai `--color-paper`, `paper-deep`, `cream`, `line` ke lavender dan tambah `brand-tint`, `on-brand-muted`
- [x] Pastikan `--color-paper` dipakai sebagai background halaman
- [x] Teks sekunder di atas latar berwarna memakai `muted-strong`
- [x] Halaman utama memakai pola bento (6.5); daftar panjang tetap grid/list
- [x] Product card: foto 1:1 → harga → judul → chip meta, wishlist melayang
- [x] Badge status memakai latar soft + teks `-text`
- [x] Offer thread terbaca sebagai timeline kartu (aktif vs lampau), bukan daftar datar
- [x] Ringkasan status deal dan timer kedaluwarsa terlihat
- [x] Hanya satu primary per layar (Kirim chat = secondary, Tolak = danger)
- [x] Bottom nav: ikon + label, tombol Jual menonjol di tengah, state aktif jelas
- [x] Header desktop tampil di halaman thread tawaran
- [x] Empty state punya CTA
- [x] Focus ring dan label form rapi
- [x] Tidak ada elemen yang hanya bisa dipahami dari warna
- [x] Semua banner sukses/error memakai `StatusBanner` (token status, role ARIA, bisa ditutup)
- [x] Aksi destruktif memakai dialog `ConfirmButton` dengan label tindakan dan akibat konkret
- [x] Skip link "Lewati ke konten utama" ada di layout utama dan berfungsi dengan keyboard
- [x] Chip filter aktif + "Reset semua" tampil di katalog dan bisa dilepas satu per satu
- [x] Chat: Enter kirim, Shift+Enter baris baru, auto-scroll sopan, tombol "Pesan baru di bawah"
- [x] Kirim ulang OTP punya jeda 30 detik dan hitung mundur yang terlihat
- [x] Input harga/NPM/OTP memakai `inputMode` yang benar; OTP memakai `one-time-code`

---

## 14. Ringkasan Satu Paragraf

Campus Thrift memakai arah **editorial bento marketplace**: latar lavender lembut, tile modular, ungu Gunadarma sebagai satu-satunya brand color, tipografi Fraunces + Geist, dan hierarki yang menomorsatukan negosiasi. Kartu produk bersih, thread tawaran eksplisit berbentuk timeline, status selalu berteks dengan latar soft, dan navigasi mobile berpusat pada aksi Jual. Tujuannya agar aplikasi terasa seperti milik kampus — terpercaya, hangat, dan mudah dijelaskan — bukan seperti marketplace generik.

---

## 15. Layar yang Masih Perlu Didesain

Sudah ada mockup bento: katalog, detail produk, negosiasi, dashboard penjual (desktop); katalog, negosiasi, filter bottom sheet (mobile).

1. Detail produk mobile (galeri + sticky bar “Tawar”)
2. Dashboard penjual mobile
3. Empty state (tawaran, wishlist, katalog kosong)
4. Auth (login, register, verifikasi OTP)
5. Notifikasi, wishlist, dan akun/profil
6. Panel admin (list/tabel, bukan bento)