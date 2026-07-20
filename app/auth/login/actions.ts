"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) redirect("/auth/login?error=invalid");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) redirect("/auth/login?error=invalid");

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) redirect("/auth/login?error=invalid");

  await createSession(user.id);
  redirect("/dashboard");
}
