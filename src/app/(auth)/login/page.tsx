import type { Metadata } from "next";
import { firstParam } from "@/lib/utils";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: PageProps<"/login">) {
  const params = await searchParams;
  const next = firstParam(params.next as string | string[] | undefined) ?? "/";
  const saved = firstParam(params.saved as string | string[] | undefined);

  return <LoginForm next={next} saved={saved} />;
}
