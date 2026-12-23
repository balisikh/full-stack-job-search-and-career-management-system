import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await requireUser();
  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      name: true,
      email: true,
      emailDigestEnabled: true,
      createdAt: true,
      profile: true,
      companies: { orderBy: { name: "asc" } },
      contacts: { orderBy: { name: "asc" } },
      applications: {
        include: {
          interviews: true,
          noteRecords: true,
          statusChanges: true,
          prepNotes: true,
          contacts: { select: { id: true, name: true } },
        },
        orderBy: { updatedAt: "desc" },
      },
      goals: true,
      reminders: true,
      resumeVersions: true,
      coverLetterTemplates: true,
      catalogJobs: true,
      notes: true,
      documents: {
        select: {
          id: true,
          applicationId: true,
          kind: true,
          originalName: true,
          mimeType: true,
          sizeBytes: true,
          createdAt: true,
        },
      },
    },
  });

  if (!account) {
    return new Response("Account not found.", { status: 404 });
  }

  return new Response(JSON.stringify({ exportedAt: new Date().toISOString(), account }, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="career-compass-backup.json"',
    },
  });
}
