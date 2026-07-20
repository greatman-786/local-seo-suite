"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";

export async function signupAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!name || !email || !password) redirect("/auth/signup?error=missing");
  if (password.length < 8) redirect("/auth/signup?error=short");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/auth/signup?error=exists");

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
  });
  await createSession(user.id);
  redirect("/dashboard/onboarding");
}
