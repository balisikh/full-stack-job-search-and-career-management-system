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
  const [resumes, templates, profile] = await Promise.all([
    prisma.resumeVersion.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, isActive: true },
    }),
    prisma.coverLetterTemplate.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, body: true },
    }),
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: {
        noticePeriod: true,
        sponsorship: true,
        rightToWork: true,
        commute: true,
      },
    }),
  ]);

  return (
    <div>
      <PageHeading
        title="New application"
        description="Paste a posting, fetch a job URL, or fill in the details manually."
      />
      <Card>
        <CardContent className="pt-6">
          <ApplicationForm
            action={createApplication}
            resumes={resumes}
            templates={templates}
            defaults={{
              ...(companyName ? { companyName } : {}),
              resumeVersionId: resumes.find((resume) => resume.isActive)?.id ?? "",
              noticePeriod: profile?.noticePeriod ?? "",
              sponsorship: profile?.sponsorship ?? "",
              rightToWork:
                profile?.rightToWork == null ? "" : profile.rightToWork ? "true" : "false",
              commute: profile?.commute ?? "",
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}