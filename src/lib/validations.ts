import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(3, "Nama minimal 3 karakter").max(80),
    npm: z
      .string()
      .trim()
      .regex(/^\d{8,12}$/, "NPM harus berupa 8-12 angka"),
    email: z.email("Format email tidak valid").trim().toLowerCase(),
    password: z.string().min(8, "Password minimal 8 karakter").max(72),
    confirmPassword: z.string(),
    whatsapp: z
      .string()
      .trim()
      .regex(/^(\+62|62|0)8\d{7,12}$/, "Nomor WhatsApp tidak valid")
      .optional()
      .or(z.literal("")),
    fakultas: z.string().trim().min(1, "Pilih fakultas"),
    prodi: z.string().trim().min(2, "Isi program studi"),
    campusId: z.string().min(1, "Pilih kampus"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password tidak sama",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().min(1, "Email wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const productSchema = z.object({
  title: z.string().trim().min(5, "Judul minimal 5 karakter").max(120),
  description: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter")
    .max(2000),
  price: z.coerce
    .number()
    .int("Harga harus bilangan bulat")
    .min(0, "Harga tidak boleh negatif")
    .max(1_000_000_000),
  categoryId: z.string().min(1, "Pilih kategori"),
  campusId: z.string().min(1, "Pilih kampus"),
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR"]),
  images: z
    .array(z.string().min(1))
    .min(1, "Minimal upload 1 foto")
    .max(5, "Maksimal 5 foto"),
});

export const offerSchema = z.object({
  productId: z.string().min(1),
  amount: z.coerce
    .number()
    .int("Nominal harus bilangan bulat")
    .min(1000, "Nominal minimal Rp1.000")
    .max(1_000_000_000),
  message: z.string().trim().max(500).optional().or(z.literal("")),
});

export const messageSchema = z.object({
  offerId: z.string().min(1),
  body: z.string().trim().min(1, "Pesan tidak boleh kosong").max(1000),
});

export const reportSchema = z.object({
  productId: z.string().min(1),
  reason: z.string().trim().min(3, "Pilih alasan laporan").max(120),
  note: z.string().trim().max(500, "Catatan maksimal 500 karakter").optional().or(z.literal("")),
});

export const profileSchema = z.object({
  name: z.string().trim().min(3).max(80),
  whatsapp: z
    .string()
    .trim()
    .regex(/^(\+62|62|0)8\d{7,12}$/, "Nomor WhatsApp tidak valid")
    .optional()
    .or(z.literal("")),
  campusId: z.string().min(1),
  fakultas: z.string().trim().min(1),
  prodi: z.string().trim().min(2),
});
