"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { buildDailyDigest, digestHtml, digestSubject, digestText } from "@/lib/digest";
import { mailConfigured, sendMail } from "@/lib/mail";

export async function updateDigestPreference(formData: FormData) {
  const user = await requireUser();
  const enabled = formData.get("emailDigestEnabled") === "true";
  await prisma.user.update({
    where: { id: user.id },
    data: { emailDigestEnabled: enabled },
  });
  revalidatePath("/reminders");
  revalidatePath("/profile");
  return { success: true };
}

export async function sendDigestNow() {
  const user = await requireUser();
  if (!user.email) return { error: "Your account has no email address." };
  if (!mailConfigured()) {
    return { error: "Email sending is not configured. Add RESEND_API_KEY and EMAIL_FROM." };
  }

  const items = await buildDailyDigest(user.id);
  const result = await sendMail(
    user.email,
    digestSubject(),
    digestHtml(items),
    digestText(items),
  );
  if (result.error) return result;

  await prisma.user.update({
    where: { id: user.id },
    data: { lastDigestSentAt: new Date() },
  });
  revalidatePath("/reminders");
  return { success: true, message: `Digest sent to ${user.email}.` };
}
