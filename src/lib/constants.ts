export const SESSION_COOKIE = "ct_session";
export const SESSION_TTL_DAYS = 30;

export const CAMPUSES = [
  { name: "Kampus Depok", slug: "depok" },
  { name: "Kampus Kalimalang", slug: "kalimalang" },
  { name: "Kampus Karawaci", slug: "karawaci" },
  { name: "Kampus Salemba", slug: "salemba" },
  { name: "Kampus Cengkareng", slug: "cengkareng" },
  { name: "Kampus Jatiwaringin", slug: "jatiwaringin" },
];

export const CATEGORIES = [
  { name: "Buku & Diktat", slug: "buku-diktat", icon: "BookOpen" },
  { name: "Alat Praktikum", slug: "alat-praktikum", icon: "FlaskConical" },
  { name: "Barang Kosan", slug: "barang-kosan", icon: "Lamp" },
  { name: "Elektronik", slug: "elektronik", icon: "Laptop" },
  { name: "Fashion", slug: "fashion", icon: "Shirt" },
  { name: "Lainnya", slug: "lainnya", icon: "Package" },
];

export const FAKULTAS = [
  "Ilmu Komputer & Teknologi Informasi",
  "Ekonomi",
  "Teknik Sipil & Perencanaan",
  "Teknologi Industri",
  "Psikologi",
  "Sastra & Kebudayaan",
  "Ilmu Kesehatan",
  "Komunikasi",
];

export const PRODUCT_CONDITIONS = [
  { value: "NEW", label: "Baru" },
  { value: "LIKE_NEW", label: "Seperti Baru" },
  { value: "GOOD", label: "Baik" },
  { value: "FAIR", label: "Cukup" },
] as const;

export const CONDITION_LABEL: Record<string, string> = {
  NEW: "Baru",
  LIKE_NEW: "Seperti Baru",
  GOOD: "Baik",
  FAIR: "Cukup",
};

export const STATUS_LABEL: Record<string, string> = {
  AVAILABLE: "Tersedia",
  BOOKED: "Booked",
  SOLD: "Sold",
};

// Status selalu warna + label teks, sesuai design system.
export const STATUS_STYLE: Record<string, string> = {
  AVAILABLE: "badge-success",
  BOOKED: "badge-warning",
  SOLD: "badge-muted",
};

export const OFFER_STATUS_LABEL: Record<string, string> = {
  PENDING: "Menunggu",
  ACCEPTED: "Diterima",
  REJECTED: "Ditolak",
  COUNTERED: "Ditawar Balik",
  CANCELLED: "Dibatalkan",
  EXPIRED: "Kedaluwarsa",
};

export const OFFER_STATUS_STYLE: Record<string, string> = {
  PENDING: "badge-warning",
  ACCEPTED: "badge-success",
  REJECTED: "badge-danger",
  COUNTERED: "badge-brand",
  CANCELLED: "badge-muted",
  EXPIRED: "badge-muted",
};
