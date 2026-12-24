import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

import { CAMPUSES, CATEGORIES } from "../src/lib/constants";

const prisma = new PrismaClient();

const daysAgo = (days: number) =>
  new Date(Date.now() - days * 24 * 60 * 60 * 1000);

const daysFromNow = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

async function main() {
  const campuses = new Map<string, string>();
  for (const campus of CAMPUSES) {
    const row = await prisma.campus.upsert({
      where: { slug: campus.slug },
      update: { name: campus.name },
      create: campus,
    });
    campuses.set(campus.slug, row.id);
  }

  const categories = new Map<string, string>();
  for (const category of CATEGORIES) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, icon: category.icon },
      create: category,
    });
    categories.set(category.slug, row.id);
  }

  const passwordHash = await bcrypt.hash("password123", 10);
  const adminHash = await bcrypt.hash("admin12345", 10);

  const usersData = [
    {
      name: "Admin Campus Thrift",
      npm: "00000000",
      email: "admin@gunadarma.ac.id",
      passwordHash: adminHash,
      role: "ADMIN" as const,
      fakultas: "Ilmu Komputer & Teknologi Informasi",
      prodi: "Sistem Informasi",
      campus: "depok",
    },
    {
      name: "Raka Pratama",
      npm: "50421001",
      email: "raka@student.gunadarma.ac.id",
      passwordHash,
      role: "STUDENT" as const,
      fakultas: "Ilmu Komputer & Teknologi Informasi",
      prodi: "Teknik Informatika",
      campus: "depok",
      whatsapp: "081234567801",
    },
    {
      name: "Sinta Maharani",
      npm: "50421002",
      email: "sinta@student.gunadarma.ac.id",
      passwordHash,
      role: "STUDENT" as const,
      fakultas: "Ilmu Komputer & Teknologi Informasi",
      prodi: "Sistem Informasi",
      campus: "kalimalang",
      whatsapp: "081234567802",
    },
    {
      name: "Bagas Saputra",
      npm: "50421003",
      email: "bagas@student.gunadarma.ac.id",
      passwordHash,
      role: "STUDENT" as const,
      fakultas: "Teknologi Industri",
      prodi: "Teknik Industri",
      campus: "karawaci",
      whatsapp: "081234567803",
    },
    {
      name: "Nadia Putri",
      npm: "50421004",
      email: "nadia@student.gunadarma.ac.id",
      passwordHash,
      role: "STUDENT" as const,
      fakultas: "Psikologi",
      prodi: "Psikologi",
      campus: "depok",
      whatsapp: "081234567804",
    },
  ];

  const users = new Map<string, string>();
  for (const item of usersData) {
    const { campus, ...data } = item;
    const row = await prisma.user.upsert({
      where: { email: data.email },
      update: {
        name: data.name,
        npm: data.npm,
        role: data.role,
        fakultas: data.fakultas,
        prodi: data.prodi,
        whatsapp: data.whatsapp ?? null,
        campusId: campuses.get(campus) ?? null,
        emailVerifiedAt: daysAgo(30),
      },
      create: {
        ...data,
        whatsapp: data.whatsapp ?? null,
        campusId: campuses.get(campus) ?? null,
        emailVerifiedAt: daysAgo(30),
      },
    });
    users.set(data.email, row.id);
  }

  const productsData = [
    {
      id: "prod-kalkulus",
      seller: "raka@student.gunadarma.ac.id",
      title: "Kalkulus Purcell Edisi 9 (Jilid 1)",
      description:
        "Buku kalkulus wajib semester 1. Kondisi baik, tidak ada halaman sobek. Ada sedikit coretan stabilo di beberapa bab. Cocok buat adik tingkat yang mau hemat.",
      price: 85000,
      category: "buku-diktat",
      campus: "depok",
      condition: "GOOD" as const,
      status: "AVAILABLE" as const,
      image: "/uploads/1796626142387-5333d762-2aae-48fe-bdb5-9c01317e99fa.jpg",
      days: 2,
    },
    {
      id: "prod-struktur-data",
      seller: "sinta@student.gunadarma.ac.id",
      title: "Diktat Struktur Data + Catatan Kuliah",
      description:
        "Diktat Struktur Data lengkap dengan catatan tulisan tangan selama satu semester. Bagus untuk belajar sebelum UAS. Bisa nego tipis.",
      price: 45000,
      category: "buku-diktat",
      campus: "kalimalang",
      condition: "LIKE_NEW" as const,
      status: "AVAILABLE" as const,
      image: "/uploads/1796626161986-15d2d55c-1862-4675-b09d-4a3554265f9c.jpg",
      days: 3,
    },
    {
      id: "prod-jas-lab",
      seller: "sinta@student.gunadarma.ac.id",
      title: "Jas Laboratorium Kimia Ukuran M",
      description:
        "Jas lab warna putih ukuran M, dipakai dua semester untuk praktikum kimia dasar. Sudah dicuci bersih, kancing lengkap. Bisa COD di Kalimalang.",
      price: 60000,
      category: "alat-praktikum",
      campus: "kalimalang",
      condition: "GOOD" as const,
      status: "AVAILABLE" as const,
      image: "/uploads/1796626196503-c5898873-150b-4970-b45f-ec6791328db1.jpg",
      days: 5,
    },
    {
      id: "prod-arduino",
      seller: "raka@student.gunadarma.ac.id",
      title: "Kit Arduino Uno + 20 Sensor",
      description:
        "Paket Arduino Uno R3 original plus breadboard, kabel jumper, dan sekitar 20 sensor (DHT11, ultrasonic, LDR, dll). Sudah tidak dipakai setelah tugas akhir.",
      price: 175000,
      category: "elektronik",
      campus: "depok",
      condition: "LIKE_NEW" as const,
      status: "BOOKED" as const,
      image: "/uploads/1796626283993-59e31906-c574-42a1-8082-623377ff3b84.jpg",
      days: 6,
    },
    {
      id: "prod-kipas",
      seller: "bagas@student.gunadarma.ac.id",
      title: "Kipas Angin Cosmos 16 Inch",
      description:
        "Kipas angin standing Cosmos, masih dingin dan normal semua tombol. Dijual karena mau pindahan kos. Bisa antar sekitar Karawaci.",
      price: 90000,
      category: "barang-kosan",
      campus: "karawaci",
      condition: "GOOD" as const,
      status: "AVAILABLE" as const,
      image: "/uploads/1796626112331-80ab78b1-e460-4a8f-8289-14a302a7dab8.webp",
      days: 1,
    },
    {
      id: "prod-rak-buku",
      seller: "nadia@student.gunadarma.ac.id",
      title: "Rak Buku Kayu 3 Tingkat",
      description:
        "Rak buku kayu minimalis tiga tingkat. Ada sedikit goresan pemakaian tapi masih kokoh. Sudah terjual, terima kasih!",
      price: 55000,
      category: "barang-kosan",
      campus: "depok",
      condition: "FAIR" as const,
      status: "SOLD" as const,
      image: "/uploads/1796626258120-9398dbd9-6d4e-43ab-819c-213fd4b16014.jpg",
      days: 12,
    },
    {
      id: "prod-panci",
      seller: "sinta@student.gunadarma.ac.id",
      title: "Set Panci Mini & Spatula Silikon",
      description:
        "Set alat masak anak kosan: panci kecil, spatula silikon, dan sendok kayu. Semua masih bersih dan layak pakai. Cocok untuk masak mie atau telur.",
      price: 70000,
      category: "barang-kosan",
      campus: "kalimalang",
      condition: "LIKE_NEW" as const,
      status: "AVAILABLE" as const,
      image: "/uploads/1796626180995-3aa21403-6992-4f24-b040-0c8b28fdf4a0.webp",
      days: 4,
    },
    {
      id: "prod-akuntansi",
      seller: "bagas@student.gunadarma.ac.id",
      title: "Pengantar Akuntansi 2 (Edisi Revisi)",
      description:
        "Buku Pengantar Akuntansi untuk mahasiswa ekonomi. Masih rapi, hanya nama pemilik di halaman pertama. Bisa COD di Salemba.",
      price: 65000,
      category: "buku-diktat",
      campus: "salemba",
      condition: "GOOD" as const,
      status: "AVAILABLE" as const,
      image: "/uploads/1796626211099-3ae7f770-73b3-4b4c-8d69-1abd6789e230.jpg",
      days: 7,
    },
    {
      id: "prod-helm",
      seller: "bagas@student.gunadarma.ac.id",
      title: "Helm GM Half Face + Kaca Spion",
      description:
        "Helm GM ukuran L, sudah SNI, kelengkapan busa masih bagus. Ada bonus kaca spion tambahan. COD di Cengkareng atau Karawaci.",
      price: 120000,
      category: "lainnya",
      campus: "cengkareng",
      condition: "GOOD" as const,
      status: "AVAILABLE" as const,
      image: "/uploads/1796626226053-b6b932e2-b5da-4787-bf6b-7874b45ae329.jpg",
      days: 9,
    },
    {
      id: "prod-laptop",
      seller: "raka@student.gunadarma.ac.id",
      title: "Laptop ASUS X441 i3 RAM 4GB",
      description:
        "Laptop ASUS X441, Intel Core i3, RAM 4GB, SSD 256GB. Layar normal, keyboard aman, baterai sudah lemah jadi sebaiknya dipakai dengan charger. Cocok untuk tugas ringan.",
      price: 2100000,
      category: "elektronik",
      campus: "depok",
      condition: "FAIR" as const,
      status: "AVAILABLE" as const,
      image: "/uploads/1796626243738-ca00c2f8-cc0d-4d29-b2f6-c0ebe064e110.jpg",
      days: 10,
    },
  ];

  // 40 produk tambahan supaya katalog berisi 50 item. Semua foto memakai file di
  // public/uploads; admin tetap bisa menggantinya lewat Edit produk.
  const additionalProducts = [
    // Buku & diktat
    { id: "prod-algoritma", seller: "raka@student.gunadarma.ac.id", title: "Algoritma & Pemrograman Rinaldi Munir", description: "Buku algoritma untuk mata kuliah semester awal. Halaman lengkap, sampul sedikit lecet di sudut.", price: 75000, category: "buku-diktat", campus: "depok", condition: "GOOD", image: "/uploads/internet-algoritma-sq.jpg", days: 4 },
    { id: "prod-fisika-dasar", seller: "sinta@student.gunadarma.ac.id", title: "Fisika Dasar Halliday Jilid 1", description: "Buku Fisika Dasar terbitan Erlangga, jilid 1. Tidak ada halaman hilang, ada beberapa sorotan stabilo.", price: 95000, category: "buku-diktat", campus: "kalimalang", condition: "GOOD", image: "/uploads/internet-fisika-dasar-sq.jpg", days: 8 },
    { id: "prod-basis-data", seller: "bagas@student.gunadarma.ac.id", title: "Diktat Basis Data Semester 3", description: "Diktat basis data plus contoh soal normalisasi. Masih bersih, jarang dipakai kuliah.", price: 40000, category: "buku-diktat", campus: "karawaci", condition: "LIKE_NEW", image: "/uploads/internet-basis-data-sq.jpg", days: 3 },
    { id: "prod-jaringan", seller: "nadia@student.gunadarma.ac.id", title: "Jaringan Komputer Tanenbaum Edisi 5", description: "Buku jaringan komputer tebal, kondisi baik. Cocok untuk referensi tugas dan skripsi.", price: 140000, category: "buku-diktat", campus: "depok", condition: "GOOD", image: "/uploads/internet-jaringan-sq.jpg", days: 6 },
    { id: "prod-modul-web", seller: "raka@student.gunadarma.ac.id", title: "Modul Praktikum Pemrograman Web", description: "Modul praktikum web lengkap dengan lembar kerja. Kunci jawaban ada di catatan terpisah, bisa ditanyakan.", price: 35000, category: "buku-diktat", campus: "jatiwaringin", condition: "LIKE_NEW", image: "/uploads/internet-modul-web-sq.jpg", days: 2 },
    { id: "prod-statistika", seller: "sinta@student.gunadarma.ac.id", title: "Buku Statistika Deskriptif", description: "Buku statistika dasar untuk ekonomi. Ada nama pemilik di halaman pertama.", price: 50000, category: "buku-diktat", campus: "salemba", condition: "GOOD", image: "/uploads/internet-statistika-sq.jpg", days: 11 },
    { id: "prod-kamus", seller: "bagas@student.gunadarma.ac.id", title: "Kamus Inggris-Indonesia Oxford", description: "Kamus tebal, sampul sudah dobel. Isi masih layak dibaca, cocok untuk tugas terjemahan.", price: 60000, category: "buku-diktat", campus: "cengkareng", condition: "FAIR", image: "/uploads/internet-kamus-sq.jpg", days: 14 },
    { id: "prod-manajemen", seller: "nadia@student.gunadarma.ac.id", title: "Manajemen Keuangan Brigham", description: "Buku manajemen keuangan untuk mahasiswa ekonomi. Kondisi rapi, tanpa coretan.", price: 90000, category: "buku-diktat", campus: "depok", condition: "GOOD", image: "/uploads/internet-manajemen-sq.jpg", days: 5 },

    // Alat praktikum
    { id: "prod-jaslab-l", seller: "sinta@student.gunadarma.ac.id", title: "Jas Laboratorium Ukuran L", description: "Jas lab putih ukuran L, kancing lengkap. Sudah dicuci, siap pakai untuk praktikum.", price: 55000, category: "alat-praktikum", campus: "kalimalang", condition: "GOOD", image: "/uploads/internet-jaslab-l-sq.jpg", days: 7 },
    { id: "prod-kacamata-safety", seller: "raka@student.gunadarma.ac.id", title: "Kacamata Safety Proyek", description: "Kacamata pelindung bening, lensa belum lecet. Baru dipakai beberapa kali.", price: 30000, category: "alat-praktikum", campus: "depok", condition: "LIKE_NEW", image: "/uploads/internet-kacamata-safety-sq.jpg", days: 1 },
    { id: "prod-mikroskop", seller: "bagas@student.gunadarma.ac.id", title: "Mikroskop Mini Biologi 100x", description: "Mikroskop portabel untuk praktikum biologi dasar. Tulisan di lensa masih jelas.", price: 155000, category: "alat-praktikum", campus: "karawaci", condition: "GOOD", image: "/uploads/internet-mikroskop-sq.jpg", days: 9, status: "BOOKED" },
    { id: "prod-gelas-ukur", seller: "nadia@student.gunadarma.ac.id", title: "Set Gelas Ukur 100ml Isi 3", description: "Tiga gelas ukur kaca 100ml, skala masih terbaca. Dikemas aman kalau dikirim.", price: 45000, category: "alat-praktikum", campus: "depok", condition: "LIKE_NEW", image: "/uploads/internet-gelas-ukur-sq.jpg", days: 4 },
    { id: "prod-multimeter", seller: "raka@student.gunadarma.ac.id", title: "Multimeter Digital SANWA", description: "Multimeter digital SANWA, probe lengkap dan masih akurat. Jarang dipakai setelah praktikum.", price: 185000, category: "alat-praktikum", campus: "depok", condition: "GOOD", image: "/uploads/internet-multimeter-sq.jpg", days: 10 },
    { id: "prod-solder", seller: "bagas@student.gunadarma.ac.id", title: "Toolkit Solder 60W + Timah", description: "Solder 60W dengan dudukan, spons, dan timah secukupnya. Cocok untuk tugas rangkaian.", price: 95000, category: "alat-praktikum", campus: "cengkareng", condition: "GOOD", image: "/uploads/internet-solder-sq.jpg", days: 6 },
    { id: "prod-helm-safety", seller: "sinta@student.gunadarma.ac.id", title: "Helm Safety Proyek", description: "Helm proyek warna kuning, tali dalam masih bagus. Dipakai sekali untuk kunjungan lapangan.", price: 40000, category: "alat-praktikum", campus: "kalimalang", condition: "GOOD", image: "/uploads/internet-helm-safety-sq.jpg", days: 13 },

    // Barang kosan
    { id: "prod-lampu-belajar", seller: "nadia@student.gunadarma.ac.id", title: "Lampu Belajar LED Lipat", description: "Lampu belajar LED lipat dengan tiga tingkat terang. Kabel dan adaptor masih lengkap.", price: 65000, category: "barang-kosan", campus: "depok", condition: "LIKE_NEW", image: "/uploads/internet-lampu-belajar-sq.jpg", days: 2 },
    { id: "prod-setrika", seller: "sinta@student.gunadarma.ac.id", title: "Setrika Listrik Philips", description: "Setrika listrik Philips yang masih panasnya normal. Basis sedikit baret tapi tidak lengket.", price: 85000, category: "barang-kosan", campus: "kalimalang", condition: "GOOD", image: "/uploads/internet-setrika-sq.jpg", days: 8 },
    { id: "prod-setrika-uap", seller: "sinta@student.gunadarma.ac.id", title: "Setrika Uap Portabel", description: "Setrika uap kecil untuk baju kuliah. Tangki air tidak bocor, kabel aman.", price: 60000, category: "barang-kosan", campus: "kalimalang", condition: "GOOD", image: "/uploads/internet-setrika-uap-sq.jpg", days: 5 },
    { id: "prod-rak-sepatu", seller: "bagas@student.gunadarma.ac.id", title: "Rak Sepatu Plastik 4 Tingkat", description: "Rak sepatu plastik empat tingkat, masih kokoh. Bisa dilepas pasang tanpa alat.", price: 50000, category: "barang-kosan", campus: "karawaci", condition: "GOOD", image: "/uploads/internet-rak-sepatu-sq.jpg", days: 12 },
    { id: "prod-rice-cooker", seller: "raka@student.gunadarma.ac.id", title: "Rice Cooker Mini 1.2L", description: "Rice cooker mini untuk satu sampai dua orang. Panci dalam masih anti lengket.", price: 120000, category: "barang-kosan", campus: "depok", condition: "LIKE_NEW", image: "/uploads/internet-rice-cooker-sq.jpg", days: 5 },
    { id: "prod-meja-lipat", seller: "nadia@student.gunadarma.ac.id", title: "Meja Lipat Belajar", description: "Meja lipat kayu untuk belajar di kasur. Engsel masih kuat dan permukaan rapi.", price: 70000, category: "barang-kosan", campus: "jatiwaringin", condition: "GOOD", image: "/uploads/internet-meja-lipat-sq.jpg", days: 9 },
    { id: "prod-kasur-lipat", seller: "bagas@student.gunadarma.ac.id", title: "Kasur Lipat Busa 90cm", description: "Kasur busa lipat kualitas sedang, tebal sekitar 8 cm. Sudah dibersihkan, ada sarung baru.", price: 110000, category: "barang-kosan", campus: "cengkareng", condition: "GOOD", image: "/uploads/internet-kasur-lipat-sq.jpg", days: 15 },
    { id: "prod-termos", seller: "sinta@student.gunadarma.ac.id", title: "Termos Air Panas 1 Liter", description: "Termos stainless 1 liter, tutup rapat dan tahan panas sekitar enam jam.", price: 45000, category: "barang-kosan", campus: "salemba", condition: "LIKE_NEW", image: "/uploads/internet-termos-sq.jpg", days: 3 },

    // Elektronik
    { id: "prod-mouse", seller: "raka@student.gunadarma.ac.id", title: "Mouse Logitech M330 Silent", description: "Mouse wireless senyap, receiver USB ada di tutup bawah. Baterai masih awet.", price: 110000, category: "elektronik", campus: "depok", condition: "LIKE_NEW", image: "/uploads/internet-mouse-sq.jpg", days: 4 },
    { id: "prod-keyboard", seller: "bagas@student.gunadarma.ac.id", title: "Keyboard Mechanical Rexus", description: "Keyboard mekanikal tenkeyless dengan switch biru. Semua tombol berfungsi, kabel USB lepas pasang.", price: 210000, category: "elektronik", campus: "karawaci", condition: "GOOD", image: "/uploads/internet-keyboard-sq.jpg", days: 7 },
    { id: "prod-headset", seller: "nadia@student.gunadarma.ac.id", title: "Headset HyperX Cloud Stinger", description: "Headset gaming dengan mikrofon lipat. Bantalan masih bagus, suara kiri kanan normal.", price: 450000, category: "elektronik", campus: "depok", condition: "GOOD", image: "/uploads/internet-headset-sq.jpg", days: 6 },
    { id: "prod-speaker-bt", seller: "sinta@student.gunadarma.ac.id", title: "Speaker Bluetooth JBL Go 3", description: "Speaker portabel JBL Go 3, baterai masih tahan sekitar empat jam. Ada bekas pemakaian di sudut.", price: 380000, category: "elektronik", campus: "kalimalang", condition: "LIKE_NEW", image: "/uploads/internet-speaker-bt-sq.jpg", days: 3 },
    { id: "prod-flashdisk", seller: "bagas@student.gunadarma.ac.id", title: "Flashdisk SanDisk 64GB", description: "Flashdisk USB 3.0, sudah diformat ulang. Tutup karet masih menempel.", price: 55000, category: "elektronik", campus: "cengkareng", condition: "LIKE_NEW", image: "/uploads/internet-flashdisk-sq.jpg", days: 2 },
    { id: "prod-webcam", seller: "raka@student.gunadarma.ac.id", title: "Webcam Logitech C270", description: "Webcam 720p untuk kuliah online dan rapat organisasi. Jepitan dan mikrofon berfungsi.", price: 175000, category: "elektronik", campus: "depok", condition: "GOOD", image: "/uploads/internet-webcam-sq.jpg", days: 10 },
    { id: "prod-powerbank", seller: "nadia@student.gunadarma.ac.id", title: "Power Bank Anker 10000mAh", description: "Power bank Anker 10000mAh, port masih kencang dan pengisian normal. Dijual karena dapat hadiah baru.", price: 185000, category: "elektronik", campus: "depok", condition: "LIKE_NEW", image: "/uploads/internet-powerbank-sq.jpg", days: 5 },
    { id: "prod-charger", seller: "sinta@student.gunadarma.ac.id", title: "Charger Laptop Lenovo 65W", description: "Adaptor charger Lenovo 65W dengan kabel daya. Cocok untuk seri ThinkPad atau IdeaPad lama.", price: 90000, category: "elektronik", campus: "kalimalang", condition: "GOOD", image: "/uploads/internet-charger-sq.jpg", days: 12 },

    // Fashion
    { id: "prod-kemeja-flanel", seller: "nadia@student.gunadarma.ac.id", title: "Kemeja Flanel Uniqlo Ukuran M", description: "Kemeja flanel motif kotak, ukuran M. Sudah terjual, terima kasih!", price: 75000, category: "fashion", campus: "depok", condition: "LIKE_NEW", image: "/uploads/internet-kemeja-flanel-sq.jpg", days: 20, status: "SOLD" },
    { id: "prod-ransel-eiger", seller: "raka@student.gunadarma.ac.id", title: "Tas Ransel Eiger 25L", description: "Tas ransel Eiger 25 liter dengan slot laptop 14 inci. Resleting dan jahitan aman.", price: 180000, category: "fashion", campus: "depok", condition: "GOOD", image: "/uploads/internet-ransel-eiger-sq.jpg", days: 9 },
    { id: "prod-jaket-bomber", seller: "bagas@student.gunadarma.ac.id", title: "Jaket Bomber Hitam Ukuran L", description: "Jaket bomber hitam polos ukuran L. Bahan tebal, pinggang masih lentur.", price: 95000, category: "fashion", campus: "karawaci", condition: "GOOD", image: "/uploads/internet-jaket-bomber-sq.jpg", days: 6 },
    { id: "prod-sepatu-converse", seller: "sinta@student.gunadarma.ac.id", title: "Sepatu Converse All Star Size 42", description: "Sepatu kanvas hitam ukuran 42. Sol masih tebal, ada bekas pemakaian wajar.", price: 250000, category: "fashion", campus: "kalimalang", condition: "FAIR", image: "/uploads/internet-sepatu-converse-sq.jpg", days: 8 },
    { id: "prod-chino", seller: "nadia@student.gunadarma.ac.id", title: "Celana Chino Cream Size 32", description: "Celana chino warna krem ukuran 32, potongan ramping. Baru dicuci, siap pakai.", price: 85000, category: "fashion", campus: "depok", condition: "GOOD", image: "/uploads/internet-chino-sq.jpg", days: 5 },

    // Lainnya
    { id: "prod-payung", seller: "raka@student.gunadarma.ac.id", title: "Payung Lipat Anti UV", description: "Payung lipat hitam dengan lapisan anti UV. Rangka masih kencang, masuk tas kecil.", price: 35000, category: "lainnya", campus: "jatiwaringin", condition: "LIKE_NEW", image: "/uploads/internet-payung-sq.jpg", days: 2 },
    { id: "prod-tumbler", seller: "sinta@student.gunadarma.ac.id", title: "Tumbler Botol Minum 750ml", description: "Tumbler 750ml warna gelap, sumbat karet tidak bocor. Ikut sedotan dan sikat pembersih.", price: 40000, category: "lainnya", campus: "salemba", condition: "LIKE_NEW", image: "/uploads/internet-tumbler-sq.jpg", days: 4 },
    { id: "prod-sepeda-lipat", seller: "bagas@student.gunadarma.ac.id", title: "Sepeda Mini Lipat 16 Inch", description: "Sepeda lipat 16 inci untuk jarak dekat di dalam kampus. Rem dan rantai baru disetel.", price: 450000, category: "lainnya", campus: "cengkareng", condition: "GOOD", image: "/uploads/internet-sepeda-lipat-sq.jpg", days: 16, status: "BOOKED" },
    { id: "prod-casing-hp", seller: "nadia@student.gunadarma.ac.id", title: "Casing HP iPhone 11 Clear Case", description: "Casing bening iPhone 11, masih transparan dan tidak kuning. Sudah terjual, terima kasih!", price: 25000, category: "lainnya", campus: "depok", condition: "NEW", image: "/uploads/internet-casing-hp-sq.jpg", days: 18, status: "SOLD" },
  ] as const;

  const allProducts = [
    ...productsData,
    ...additionalProducts.map((item) => ({ status: "AVAILABLE" as const, ...item })),
  ];

  for (const item of allProducts) {
    const sellerId = users.get(item.seller)!;
    const categoryId = categories.get(item.category)!;
    const campusId = campuses.get(item.campus)!;

    await prisma.product.upsert({
      where: { id: item.id },
      update: {
        title: item.title,
        description: item.description,
        price: item.price,
        condition: item.condition,
        status: item.status,
        soldAt: item.status === "SOLD" ? daysAgo(2) : null,
        isActive: true,
        categoryId,
        campusId,
        sellerId,
      },
      create: {
        id: item.id,
        title: item.title,
        description: item.description,
        price: item.price,
        condition: item.condition,
        status: item.status,
        categoryId,
        campusId,
        sellerId,
        createdAt: daysAgo(item.days),
        soldAt: item.status === "SOLD" ? daysAgo(2) : null,
        images: {
          create: [{ url: item.image, sortOrder: 0 }],
        },
      },
    });

    const existingImage = await prisma.productImage.findFirst({
      where: { productId: item.id },
    });
    if (!existingImage) {
      await prisma.productImage.create({
        data: { productId: item.id, url: item.image, sortOrder: 0 },
      });
    }
    // Foto yang sudah diganti admin tidak boleh ditimpa saat seed dijalankan ulang.
  }

  const offerAcceptedId = "offer-arduino-accepted";
  await prisma.offer.upsert({
    where: { id: offerAcceptedId },
    update: { status: "ACCEPTED", expiresAt: daysFromNow(5) },
    create: {
      id: offerAcceptedId,
      productId: "prod-arduino",
      buyerId: users.get("sinta@student.gunadarma.ac.id")!,
      proposedById: users.get("sinta@student.gunadarma.ac.id")!,
      amount: 150000,
      message: "Halo, bisa 150rb? Saya ambil di Depok sore ini.",
      status: "ACCEPTED",
      expiresAt: daysFromNow(5),
      createdAt: daysAgo(1),
    },
  });

  await prisma.chatMessage.createMany({
    data: [
      {
        id: "chat-1",
        offerId: offerAcceptedId,
        senderId: users.get("sinta@student.gunadarma.ac.id")!,
        body: "Halo, bisa 150rb? Saya ambil di Depok sore ini.",
        createdAt: daysAgo(1),
      },
      {
        id: "chat-2",
        offerId: offerAcceptedId,
        senderId: users.get("raka@student.gunadarma.ac.id")!,
        body: "Boleh, 150rb oke. Nanti ketemuan di lobi kampus D ya.",
        createdAt: daysAgo(1),
      },
      {
        id: "chat-3",
        offerId: offerAcceptedId,
        senderId: users.get("sinta@student.gunadarma.ac.id")!,
        body: "Siap, nanti aku kabari kalau sudah sampai.",
        createdAt: daysAgo(1),
      },
    ],
    skipDuplicates: true,
  });

  const offerParentId = "offer-akuntansi-parent";
  await prisma.offer.upsert({
    where: { id: offerParentId },
    update: { status: "COUNTERED", expiresAt: daysFromNow(5) },
    create: {
      id: offerParentId,
      productId: "prod-akuntansi",
      buyerId: users.get("nadia@student.gunadarma.ac.id")!,
      proposedById: users.get("nadia@student.gunadarma.ac.id")!,
      amount: 50000,
      message: "Buku akuntansinya masih ada? Saya tawar 50rb ya.",
      status: "COUNTERED",
      expiresAt: daysFromNow(5),
      createdAt: daysAgo(2),
    },
  });

  await prisma.offer.upsert({
    where: { id: "offer-akuntansi-counter" },
    update: { status: "PENDING", expiresAt: daysFromNow(6) },
    create: {
      id: "offer-akuntansi-counter",
      productId: "prod-akuntansi",
      buyerId: users.get("nadia@student.gunadarma.ac.id")!,
      proposedById: users.get("bagas@student.gunadarma.ac.id")!,
      parentOfferId: offerParentId,
      amount: 60000,
      message: "Bisa 60rb? Sudah termasuk ongkir ke Salemba.",
      status: "PENDING",
      expiresAt: daysFromNow(6),
      createdAt: daysAgo(2),
    },
  });

  await prisma.offer.upsert({
    where: { id: "offer-kalkulus-pending" },
    update: { status: "PENDING", expiresAt: daysFromNow(7) },
    create: {
      id: "offer-kalkulus-pending",
      productId: "prod-kalkulus",
      buyerId: users.get("bagas@student.gunadarma.ac.id")!,
      proposedById: users.get("bagas@student.gunadarma.ac.id")!,
      amount: 70000,
      message: "Buku kalkulusnya masih ada? Nego jadi 70rb ya.",
      status: "PENDING",
      expiresAt: daysFromNow(7),
      createdAt: daysAgo(0),
    },
  });

  // Fixture untuk npm run check: dua tawaran PENDING bersaing di produk yang sama.
  const competitiveOffers = [
    {
      id: "offer-jaslab-bagas",
      buyer: "bagas@student.gunadarma.ac.id",
      amount: 45000,
    },
    {
      id: "offer-jaslab-nadia",
      buyer: "nadia@student.gunadarma.ac.id",
      amount: 50000,
    },
  ];

  for (const item of competitiveOffers) {
    await prisma.offer.upsert({
      where: { id: item.id },
      update: { status: "PENDING", expiresAt: daysFromNow(7) },
      create: {
        id: item.id,
        productId: "prod-jas-lab",
        buyerId: users.get(item.buyer)!,
        proposedById: users.get(item.buyer)!,
        amount: item.amount,
        message: "Masih ada? Saya butuh untuk praktikum minggu depan.",
        status: "PENDING",
        expiresAt: daysFromNow(7),
        createdAt: daysAgo(0),
      },
    });
  }

  // Fixture cancel: hanya pengaju (Bagas) yang boleh membatalkan.
  await prisma.offer.upsert({
    where: { id: "offer-panci-cancel" },
    update: { status: "PENDING", expiresAt: daysFromNow(7) },
    create: {
      id: "offer-panci-cancel",
      productId: "prod-panci",
      buyerId: users.get("bagas@student.gunadarma.ac.id")!,
      proposedById: users.get("bagas@student.gunadarma.ac.id")!,
      amount: 60000,
      message: "Set pancinya masih lengkap? Nego 60rb.",
      status: "PENDING",
      expiresAt: daysFromNow(7),
      createdAt: daysAgo(0),
    },
  });

  // Fixture expiry: PENDING tapi sudah lewat batas, harus ditolak saat direspons.
  await prisma.offer.upsert({
    where: { id: "offer-helm-expired" },
    update: { status: "PENDING", expiresAt: daysAgo(1) },
    create: {
      id: "offer-helm-expired",
      productId: "prod-helm",
      buyerId: users.get("nadia@student.gunadarma.ac.id")!,
      proposedById: users.get("nadia@student.gunadarma.ac.id")!,
      amount: 100000,
      message: "Helmnya masih ada? Tawar 100rb.",
      status: "PENDING",
      expiresAt: daysAgo(1),
      createdAt: daysAgo(8),
    },
  });

  const wishlists = [
    { email: "raka@student.gunadarma.ac.id", productId: "prod-kipas" },
    { email: "raka@student.gunadarma.ac.id", productId: "prod-jas-lab" },
    { email: "sinta@student.gunadarma.ac.id", productId: "prod-laptop" },
    { email: "nadia@student.gunadarma.ac.id", productId: "prod-kalkulus" },
  ];

  for (const wishlist of wishlists) {
    await prisma.wishlist.upsert({
      where: {
        userId_productId: {
          userId: users.get(wishlist.email)!,
          productId: wishlist.productId,
        },
      },
      update: {},
      create: {
        userId: users.get(wishlist.email)!,
        productId: wishlist.productId,
      },
    });
  }

  const notifications = [
    {
      id: "notif-1",
      email: "raka@student.gunadarma.ac.id",
      type: "OFFER_RECEIVED" as const,
      title: "Tawaran baru untuk Kalkulus Purcell",
      body: "Bagas menawar Rp70.000. Cek dan balas tawarannya.",
      link: "/tawaran",
      isRead: false,
    },
    {
      id: "notif-2",
      email: "raka@student.gunadarma.ac.id",
      type: "PRODUCT_BOOKED" as const,
      title: "Kit Arduino berhasil dibooking",
      body: "Tawaran Sinta sebesar Rp150.000 sudah kamu terima.",
      link: "/dashboard",
      isRead: false,
    },
    {
      id: "notif-3",
      email: "sinta@student.gunadarma.ac.id",
      type: "OFFER_ACCEPTED" as const,
      title: "Tawaranmu diterima!",
      body: "Kit Arduino Uno + 20 Sensor milik Raka sudah dibooking untukmu.",
      link: "/tawaran",
      isRead: false,
    },
    {
      id: "notif-4",
      email: "bagas@student.gunadarma.ac.id",
      type: "OFFER_COUNTERED" as const,
      title: "Ada tawaran balik untuk Pengantar Akuntansi",
      body: "Penjual mengajukan harga Rp60.000.",
      link: "/tawaran",
      isRead: true,
    },
  ];

  for (const notification of notifications) {
    await prisma.notification.upsert({
      where: { id: notification.id },
      update: {},
      create: {
        id: notification.id,
        userId: users.get(notification.email)!,
        type: notification.type,
        title: notification.title,
        body: notification.body,
        link: notification.link,
        isRead: notification.isRead,
      },
    });
  }

  console.log("Seed selesai.");
  console.log('Login demo mahasiswa : raka@student.gunadarma.ac.id / password123');
  console.log('Login demo admin     : admin@gunadarma.ac.id / admin12345');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
