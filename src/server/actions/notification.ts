"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function markNotificationReadAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const href = String(formData.get("href") ?? "/notifikasi");

  await prisma.notification.updateMany({
    where: { id, userId: user.id },
    data: { isRead: true },
  });

  revalidatePath("/notifikasi");
  revalidatePath("/", "layout");

  if (href.startsWith("/") && !href.startsWith("//")) redirect(href);
  redirect("/notifikasi");
}

export async function markAllNotificationsReadAction() {
  const user = await requireUser();
  await prisma.notification.updateMany({
    where: { userId: user.id, isRead: false },
    data: { isRead: true },
  });
  revalidatePath("/notifikasi");
  revalidatePath("/", "layout");
  redirect("/notifikasi");
}

export async function deleteNotificationAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  await prisma.notification.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/notifikasi");
  revalidatePath("/", "layout");
  redirect("/notifikasi");
}
