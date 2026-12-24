"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/mailer";
import { consumeVerificationCode, createVerificationCode } from "@/lib/verification";
import type { ActionState } from "@/lib/action-state";
import { clearAttempts, isRateLimited, recordFailedAttempt } from "@/lib/rate-limit";

const emailSchema = z.string().trim().toLowerCase().email("Email tidak valid");
const codeSchema = z.string().trim().regex(/^\d{6}$/, "Kode terdiri dari 6 angka");

export async function verifyEmailAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = emailSchema.safeParse(formData.get("email"));
  const code = codeSchema.safeParse(formData.get("code"));

  if (!email.success) return { status: "error", message: "Email tidak valid." };
  if (!code.success) {
    return { status: "error", errors: { code: [code.error.issues[0].message] } };
  }

  const attemptKey = `verify:${email.data}`;
  if (isRateLimited(attemptKey)) {
    return {
      status: "error",
      message: "Terlalu banyak percobaan. Coba lagi dalam 15 menit.",
    };
  }

  const user = await prisma.user.findUnique({ where: { email: email.data } });
  if (!user) return { status: "error", message: "Kode verifikasi salah." };

  if (user.emailVerifiedAt) {
    redirect("/login?saved=Email+sudah+terverifikasi.+Silakan+masuk.");
  }

  const error = await consumeVerificationCode(user.id, code.data);
  if (error) {
    recordFailedAttempt(attemptKey);
    return { status: "error", message: error };
  }

  clearAttempts(attemptKey);
  await createSession(user.id);
  redirect("/");
}

export async function resendVerificationAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success) return { status: "error", message: "Email tidak valid." };

  const attemptKey = `resend:${email.data}`;
  if (isRateLimited(attemptKey)) {
    return {
      status: "error",
      message: "Terlalu banyak permintaan kode. Coba lagi dalam 15 menit.",
    };
  }
  recordFailedAttempt(attemptKey);

  const user = await prisma.user.findUnique({ where: { email: email.data } });
  if (user && !user.emailVerifiedAt) {
    const code = await createVerificationCode(user.id);
    try {
      await sendVerificationEmail(user.email, code);
    } catch {
      return { status: "error", message: "Gagal mengirim email. Coba lagi sebentar." };
    }
  }

  return { status: "success", message: "Kode baru sudah dikirim ke emailmu." };
}
