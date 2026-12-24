"use server";

import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { createSession, destroySession, hashPassword, verifyPassword } from "@/lib/auth";
import { sendVerificationEmail } from "@/lib/mailer";
import { createVerificationCode } from "@/lib/verification";
import { loginSchema, registerSchema } from "@/lib/validations";
import type { ActionState } from "@/lib/action-state";
import {
  clearAttempts,
  isRateLimited,
  recordFailedAttempt,
} from "@/lib/rate-limit";

function fieldErrors(error: { flatten: () => { fieldErrors: Record<string, string[]> } }) {
  return error.flatten().fieldErrors;
}

function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

async function startVerification(user: { id: string; email: string }): Promise<never> {
  const base = `/verifikasi?email=${encodeURIComponent(user.email)}`;
  const code = await createVerificationCode(user.id);

  try {
    await sendVerificationEmail(user.email, code);
  } catch {
    redirect(`${base}&error=${encodeURIComponent("Gagal mengirim email verifikasi. Coba kirim ulang.")}`);
  }

  redirect(`${base}&sent=1`);
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  const attemptKey = `login:${parsed.data.email}`;
  if (isRateLimited(attemptKey)) {
    return {
      status: "error",
      message: "Terlalu banyak percobaan masuk. Coba lagi dalam 15 menit.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    recordFailedAttempt(attemptKey);
    return { status: "error", message: "Email atau password salah." };
  }

  clearAttempts(attemptKey);

  if (!user.emailVerifiedAt) {
    return startVerification(user);
  }

  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    npm: formData.get("npm"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    whatsapp: formData.get("whatsapp") ?? "",
    fakultas: formData.get("fakultas"),
    prodi: formData.get("prodi"),
    campusId: formData.get("campusId"),
  });

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  const data = parsed.data;

  const attemptKey = `register:${data.email}`;
  if (isRateLimited(attemptKey)) {
    return {
      status: "error",
      message: "Terlalu banyak percobaan pendaftaran. Coba lagi dalam 15 menit.",
    };
  }
  recordFailedAttempt(attemptKey);

  const [emailTaken, npmTaken, campus] = await Promise.all([
    prisma.user.findUnique({ where: { email: data.email } }),
    prisma.user.findUnique({ where: { npm: data.npm } }),
    prisma.campus.findUnique({ where: { id: data.campusId } }),
  ]);

  if (emailTaken) {
    return { status: "error", message: "Email ini sudah terdaftar." };
  }
  if (npmTaken) {
    return { status: "error", message: "NPM ini sudah terdaftar." };
  }
  if (!campus) {
    return { status: "error", message: "Kampus tidak ditemukan." };
  }

  const user = await prisma.user.create({
    data: {
      name: data.name,
      npm: data.npm,
      email: data.email,
      passwordHash: await hashPassword(data.password),
      whatsapp: data.whatsapp || null,
      fakultas: data.fakultas,
      prodi: data.prodi,
      campusId: data.campusId,
    },
  });

  return startVerification(user);
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}
