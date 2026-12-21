import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import { companyTags } from "@/lib/company-tags";

export async function GET() {
  const user = await requireUser();
  const companies = await prisma.company.findMany({
    where: { userId: user.id },
    include: { _count: { select: { applications: true, contacts: true } } },
    orderBy: { name: "asc" },
  });

  const csv = toCsv(
    ["Name", "Website", "Stack", "Notes", "Applications", "Contacts"],
    companies.map((company) => [
      company.name,
      company.website,
      companyTags(company.notes, company.stack).join("; "),
      company.notes,
      company._count.applications,
      company._count.contacts,
    ]),
  );

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="career-compass-companies.csv"',
    },
  });
}
