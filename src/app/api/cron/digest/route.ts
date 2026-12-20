import { prisma } from "@/lib/db";
import { buildDailyDigest, digestHtml, digestSubject, digestText } from "@/lib/digest";
import { londonDateKey, londonHour } from "@/lib/london";
import { mailConfigured, sendMail } from "@/lib/mail";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!mailConfigured()) {
    return Response.json({ error: "Email sending is not configured." }, { status: 503 });
  }

  const now = new Date();
  const hour = londonHour(now);
  if (hour !== 8 && hour !== 9) {
    return Response.json({ skipped: true, reason: "Outside the morning UK send window." });
  }

  const todayKey = londonDateKey(now);
  const users = await prisma.user.findMany({
    where: { emailDigestEnabled: true, email: { not: "" } },
    select: { id: true, email: true, lastDigestSentAt: true },
  });

  let sent = 0;
  for (const user of users) {
    if (user.lastDigestSentAt && londonDateKey(user.lastDigestSentAt) === todayKey) {
      continue;
    }
    const items = await buildDailyDigest(user.id, now);
    const result = await sendMail(
      user.email,
      digestSubject(now),
      digestHtml(items),
      digestText(items),
    );
    if (result.success) {
      await prisma.user.update({
        where: { id: user.id },
        data: { lastDigestSentAt: now },
      });
      sent += 1;
    }
  }

  return Response.json({ sent });
}
