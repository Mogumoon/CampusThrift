import "server-only";

import { createHash, randomInt } from "node:crypto";

import { prisma } from "./prisma";

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function hashCode(code: string) {
  return createHash("sha256").update(code).digest("hex");
}

export async function createVerificationCode(userId: string) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { userId } }),
    prisma.verificationToken.create({
      data: {
        userId,
        codeHash: hashCode(code),
        expiresAt: new Date(Date.now() + CODE_TTL_MS),
      },
    }),
  ]);

  return code;
}

// Mengembalikan pesan error, atau null kalau kode benar dan user sudah diverifikasi.
export async function consumeVerificationCode(userId: string, code: string) {
  const token = await prisma.verificationToken.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  if (!token) return "Kode tidak ditemukan. Minta kode baru.";
  if (token.expiresAt.getTime() < Date.now()) {
    return "Kode sudah kedaluwarsa. Minta kode baru.";
  }
  if (token.attempts >= MAX_ATTEMPTS) {
    return "Terlalu banyak percobaan. Minta kode baru.";
  }

  if (token.codeHash !== hashCode(code)) {
    await prisma.verificationToken.update({
      where: { id: token.id },
      data: { attempts: { increment: 1 } },
    });
    return "Kode verifikasi salah.";
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { emailVerifiedAt: new Date() },
    }),
    prisma.verificationToken.deleteMany({ where: { userId } }),
  ]);

  return null;
}
