import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";

export async function GET() {
  const user = await requireUser();
  const contacts = await prisma.contact.findMany({
    where: { userId: user.id },
    include: {
      company: true,
      applications: { select: { title: true }, orderBy: { updatedAt: "desc" } },
    },
    orderBy: { name: "asc" },
  });

  const csv = toCsv(
    [
      "Name",
      "Company",
      "Role",
      "Email",
      "Phone",
      "Last contacted",
      "Next follow-up",
      "Applications",
      "Notes",
    ],
    contacts.map((contact) => [
      contact.name,
      contact.company?.name ?? "",
      contact.role,
      contact.email,
      contact.phone,
      contact.lastContactedAt?.toISOString() ?? "",
      contact.nextFollowUpAt?.toISOString() ?? "",
      contact.applications.map((application) => application.title).join("; "),
      contact.notes,
    ]),
  );

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="career-compass-contacts.csv"',
    },
  });
}
