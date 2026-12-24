# Campus Thrift — Design System Documentation (`Bento Lavender`)

**Versi:** 1.0  
**Produk:** Campus Thrift (Platform Barang Bekas & Barter Mahasiswa)  
**Estetika:** Bento Grid, Soft Lavender, Editorial Serif & Clean Sans-Serif  

---

## 1. Filosofi & Prinsip Desain
1. **Bento Modularity:** Informasi dikelompokkan dalam kartu-kartu (*cards*) modular dengan sudut membulat besar (*squircle*) yang memberikan hierarki visual yang jelas dan mudah dipindai.
2. **Academic Trust & Warmth:** Menggunakan perpaduan tipografi *editorial serif* untuk judul dan nominal harga (menciptakan kesan kurasi dan kredibilitas) dengan *sans-serif* modern untuk keterbacaan antarmuka.
3. **Transparent Negotiation:** Status tawar-menawar (*Pending*, *Countered*, *Booked*, *Sold*) dan lokasi kampus ditampilkan secara eksplisit menggunakan *pill badges* berkode warna.

---

## 2. Sistem Warna (Color Tokens)

### Primary & Brand Colors
| Token Name | Hex Code | Penggunaan |
| :--- | :--- | :--- |
| `--color-brand-primary` | `#4A2582` | Hero banner utama, tombol aksi primer (*Primary CTA*), aksen aktif. |
| `--color-brand-primary-hover` | `#3B1D69` | State *hover* untuk tombol dan elemen interaktif primer. |
| `--color-brand-lavender` | `#DDD3F3` | Kartu highlight sekunder (contoh: kartu *Nego Aktif*), placeholder gambar. |
| `--color-brand-tint` | `#EFEBF9` | Background avatar, badge lokasi kampus, dan elemen sub-kontainer. |

### Surface & Background Colors
| Token Name | Hex Code | Penggunaan |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F4F1FA` | Latar belakang utama halaman (*App Canvas*). |
| `--bg-surface` | `#FFFFFF` | Latar belakang kartu (*Bento Cards*), modal, dan bar navigasi. |
| `--bg-surface-subtle` | `#F8F7FC` | Latar belakang kartu sekunder, input field, dan area *chat bubble* masuk. |

### Text & Border Colors
| Token Name | Hex Code | Penggunaan |
| :--- | :--- | :--- |
| `--text-primary` | `#1E192B` | Judul utama, harga produk, teks konten utama. |
| `--text-secondary` | `#5E5770` | Deskripsi produk, label pendukung, sub-judul. |
| `--text-muted` | `#8E87A0` | Metadata waktu, *eyebrow labels* (huruf kapital kecil), placeholder input. |
| `--text-on-dark` | `#FFFFFF` | Teks di atas permukaan `--color-brand-primary`. |
| `--border-subtle` | `#E4DFF0` | Garis tepi kartu, pembatas (*divider*), dan outline tombol sekunder. |
| `--border-active` | `#4A2582` | Garis tepi pada filter chip aktif dan fokus input. |

### Semantic & Status Colors
| Status | Background | Text / Accent | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Tersedia (Available)** | `#E2F4EA` | `#1B6B43` | Badge status barang siap COD. |
| **Pending / Warning** | `#FEF3C7` | `#92400E` | Badge tawaran menunggu balasan, sisa waktu negosiasi. |
| **Booked / Countered** | `#EDE9FE` | `#5B21B6` | Badge barang sudah di-booking atau tawaran dibalas (*Countered*). |
| **Destructive / Sold** | `#FEE2E2` | `#991B1B` | Tombol *Tolak*, ikon *Wishlist* aktif (`#B91C1C`), status *Sold*. |

---

## 3. Tipografi (Typography)

### Font Families
* **Display & Price Font (`--font-serif`):** `Playfair Display` atau `Lora` (Serif klasik dengan kontras stroke tinggi). Digunakan untuk *Hero Headline*, *Section Headers*, dan *Nominal Harga* agar menonjol secara visual.
* **UI & Body Font (`--font-sans`):** `Plus Jakarta Sans` atau `Inter`. Digunakan untuk label navigasi, deskripsi, chip filter, dan sistem chat.

### Type Scale
| Role | Font Family | Size (Desktop / Mobile) | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | Serif | `44px` / `32px` | `700` (Bold) | `1.15` | `-0.02em` |
| **Price Display (Large)** | Serif | `36px` / `28px` | `700` (Bold) | `1.1` | `-0.01em` |
| **Price Card (Medium)** | Serif | `24px` / `20px` | `700` (Bold) | `1.2` | `-0.01em` |
| **Card Title** | Sans | `16px` / `15px` | `600` (SemiBold) | `1.4` | `0` |
| **Body Text** | Sans | `14px` / `14px` | `400` (Regular) | `1.5` | `0` |
| **Chip & Button** | Sans | `13px` / `13px` | `600` (SemiBold) | `1.0` | `0.01em` |
| **Eyebrow / Overline** | Sans | `11px` / `10px` | `700` (Bold) | `1.2` | `0.08em` (Uppercase) |

---

## 4. Tata Letak & Grid (Bento Layout System)

### Container & Spacing
* **Max Container Width:** `1280px` (terpusat dengan padding horizontal `24px` di desktop dan `16px` di mobile).
* **Bento Grid Gap:** `20px` (Desktop) dan `12px` (Mobile).
* **Border Radius:**
  * `--radius-card-lg`: `28px` (Hero card & kartu besar).
  * `--radius-card-md`: `20px` (Kartu produk standar, panel chat, ringkasan statistik).
  * `--radius-input`: `14px` (Kolom input tawaran, kotak pesan chat).
  * `--radius-pill`: `9999px` (Tombol utama, filter chips, status badges).

### Struktur Grid Katalog (Desktop)
1. **Baris Atas (2 Kolom Asimetris - 6:6):**
   * *Kiri:* Hero Card ungu gelap (`#4A2582`) dengan CTA utama.
   * *Kanan (Nested Grid):* Atas berisi Panel Filter Kategori & Status; Bawah terbagi dua kolom untuk kartu statistik **Harga Rata-rata** dan **Nego Aktif**.
2. **Baris Produk (2 Kolom Utama - 6:6):**
   * *Kiri:* 1 Kartu Produk Unggulan (*Featured Vertical Card*) dengan area foto besar di atas dan detail di bawah.
   * *Kanan:* Grid `2x2` berisi 4 Kartu Produk Horizontal (foto di sisi kiri 40%, detail harga & kampus di sisi kanan 60%).

---

## 5. Komponen UI Utama (Core Components)

### A. Navigation Bar
* **Desktop Top Bar:** Logo *Campus Thrift* + sub-label `BEKAS & BARTER` di kiri, *Pill Search Bar* di tengah, dan tautan navigasi teks (`Tawaran`, `Wishlist`, `Notifikasi` dengan *counter pill*) serta *User Avatar Initials* (`RP`) di kanan.
* **Mobile Bottom Navigation:** Bar mengambang/menempel di bawah dengan 5 item: `Jelajah`, `Wishlist`, tombol tengah menonjol `+` (`Jual`), `Tawaran`, dan `Toko`.

### B. Product Card (Kartu Barang)
* **Elemen Wajib:**
  * Status Badge di pojok kiri atas gambar (`TERSEDIA`, `BOOKED`, `SOLD`).
  * Tombol *Wishlist* berbentuk lingkaran putih (`36px x 36px`) dengan ikon hati di pojok kanan atas gambar.
  * Nominal harga dengan font Serif.
  * Nama barang maksimal 2 baris (*line-clamp-2*).
  * Metadata bawah: Pill lokasi kampus berikon pin/kompas (contoh: `⌖ DEPOK`, `⌖ KALIMALANG`) + Pill kondisi barang (`BARU`, `SEPERTI BARU`, `BAIK`, `CUKUP`).

### C. Interactive Filter & Sort Bar
* **Category Chips:** Bentuk kapsul (*pill*). State *default* menggunakan latar putih dengan border `#E4DFF0`. State *aktif* menggunakan border tebal `1.5px solid #4A2582` dan teks tebal `#4A2582`.
* **Bottom Sheet / Modal Filter (Mobile & Overlay):**
  * *Rentang Harga:* Dual-handle range slider berwarna ungu primer (`#4A2582`) dengan tampilan harga rata-rata di bawahnya.
  * *Kondisi & Kampus:* Pilihan chip multi-select untuk lokasi kampus (`Depok`, `Kalimalang`, `Karawaci`, `Salemba`, `Cengkareng`, `Jatiwaringin`).

### D. Negotiation & Deal Tracker (Sistem Nego Tercatat)
Komponen khas Campus Thrift yang memisahkan alur tawar-menawar terstruktur dengan obrolan bebas:
1. **Status Deal Card:** Menampilkan harga awal, harga tawaran terakhir, sisa waktu berlaku tawaran (contoh: `Sisa 2 hari 4 jam`), dan 3 tombol aksi sejajar:
   * `Terima` (Solid `#1E192B` atau `#4A2582`, teks putih).
   * `Counter` (Outline `#4A2582`, teks `#4A2582`).
   * `Tolak` (Outline `#FCA5A5`, teks `#B91C1C`).
2. **Riwayat Tawaran (Timeline List):** Kartu vertikal kronologis yang mencatat setiap angka tawaran, siapa yang mengajukan (`Pembeli` vs `Anda`), waktu pengajuan, dan badge status (`COUNTERED`, `PENDING`).
3. **Chat Negosiasi:** Terintegrasi di sisi kanan (desktop) atau tab terpisah `Tawaran | Chat` (mobile). Menyertakan *system event pill* di tengah alur chat (misal: *"Raka mengajukan Rp65.000"*) serta banner pengingat *"Pembayaran terjadi di luar aplikasi (COD)"*.

### E. Seller Dashboard (`Toko Saya`)
* **KPI Summary Row:** 4 kartu metrik sejajar (`Nilai Terjual`, `Tersedia`, `Dibooking`, `Terjual bulan ini`).
* **Perlu Direspons:** Daftar tawaran masuk yang membutuhkan aksi cepat dengan tombol `Lihat`.
* **Tawaran 7 Hari Terakhir:** Grafik batang vertikal (*bar chart*) sederhana dengan batang membulat berwarna ungu untuk memantau aktivitas mingguan.
* **Wishlist Masuk:** Angka besar Serif yang menunjukkan total ketertarikan pembeli pada katalog penjual.

---

## 6. Panduan Microcopy & Konten
* **Penulisan Harga:** Gunakan format `Rp85.000` (tanpa spasi setelah `Rp` dan menggunakan titik sebagai pemisah ribuan). Untuk ringkasan statistik besar, gunakan singkatan `Rp329rb` atau `Rp1,5jt+`.
* **Lokasi Kampus:** Selalu awali dengan simbol titik/lokasi (`⌖`) dan gunakan huruf kapital pada badge kartu (`DEPOK`, `KARAWACI`, `SALEMBA`).
* **Edukasi Keamanan COD:** Selalu sertakan pengingat singkat pada halaman detail dan negosiasi: *"Ketemu di area kampus yang ramai, cek barang sebelum bayar."*
```

Apakah ada bagian tertentu yang ingin Anda kembangkan lebih lanjut, misalnya spesifikasi token CSS/Tailwind-nya atau alur interaksinya?