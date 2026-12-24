import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Daftar" };
// Daftar kampus dibaca dari database, jangan dibekukan saat build.
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const campuses = await prisma.campus.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return <RegisterForm campuses={campuses} />;
}
