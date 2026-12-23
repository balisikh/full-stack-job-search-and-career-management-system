"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { signOut } from "@/auth";

export async function deleteAccount(formData: FormData) {
  const user = await requireUser();
  const email = formData.get("email")?.toString().trim().toLowerCase() ?? "";
  const password = formData.get("password")?.toString() ?? "";

  if (!email || !password) {
    return { error: "Enter your email and password to delete this account." };
  }

  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: { email: true, passwordHash: true },
  });
  if (!account?.passwordHash) {
    return { error: "This account cannot be deleted from here." };
  }
  if (account.email.toLowerCase() !== email) {
    return { error: "The email does not match this account." };
  }

  const valid = await bcrypt.compare(password, account.passwordHash);
  if (!valid) return { error: "The password is incorrect." };

  await prisma.user.delete({ where: { id: user.id } });
  await signOut({ redirectTo: "/login" });
  return { success: true };
}
