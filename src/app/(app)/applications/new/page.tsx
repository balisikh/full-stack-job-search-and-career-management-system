import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { createApplication } from "@/app/actions/applications";
import { PageHeading } from "@/components/page-heading";
import { ApplicationForm } from "@/components/application-form";
import { Card, CardContent } from "@/components/ui/card";

export default async function NewApplicationPage({
  searchParams,
}: PageProps<"/applications/new">) {
  const user = await requireUser();
  const { company } = await searchParams;
  const companyName = typeof company === "string" ? company : undefined;
  const resumes = await prisma.resumeVersion.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, name: true },
  });

  return (
    <div>
      <PageHeading
        title="New application"
        description="Paste a posting or fill in the details manually."
      />
      <Card>
        <CardContent className="pt-6">
          <ApplicationForm
            action={createApplication}
            resumes={resumes}
            defaults={companyName ? { companyName } : undefined}
          />
        </CardContent>
      </Card>
    </div>
  );
}