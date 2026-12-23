import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { ProfileForm } from "@/components/profile-form";
import { ResumeForm } from "@/components/resume-form";
import { ResumeItem } from "@/components/resume-item";
import { EmptyState } from "@/components/empty-state";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DocumentForm } from "@/components/document-form";
import { DocumentList } from "@/components/document-list";
import { CoverLetterTemplateForm } from "@/components/cover-letter-template-form";
import { CoverLetterTemplateItem } from "@/components/cover-letter-template-item";
import { PasswordForm } from "@/components/password-form";
import { DeleteAccountForm } from "@/components/delete-account-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile, resumes, documents, templates] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.resumeVersion.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.document.findMany({
      where: { userId: user.id, applicationId: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, originalName: true, kind: true, sizeBytes: true },
    }),
    prisma.coverLetterTemplate.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeading
        title="Profile"
        description="Career narrative, skills, and resume versions."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Career profile</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForm
            defaults={{
              headline: profile?.headline ?? "",
              summary: profile?.summary ?? "",
              linkedInUrl: profile?.linkedInUrl ?? "",
              githubUrl: profile?.githubUrl ?? "",
              websiteUrl: profile?.websiteUrl ?? "",
              skills: profile?.skills.join(", ") ?? "",
              targetRoles: profile?.targetRoles.join(", ") ?? "",
              noticePeriod: profile?.noticePeriod ?? "",
              sponsorship: profile?.sponsorship ?? "",
              rightToWork:
                profile?.rightToWork == null ? "" : profile.rightToWork ? "true" : "false",
              commute: profile?.commute ?? "",
              targetSalary: profile?.targetSalary ? String(profile.targetSalary) : "",
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resume versions (Markdown)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <ul className="space-y-3">
            {resumes.map((r) => (
              <ResumeItem
                key={r.id}
                resume={{
                  id: r.id,
                  name: r.name,
                  content: r.content,
                  isActive: r.isActive,
                }}
              />
            ))}
            {resumes.length === 0 && (
              <EmptyState
                title="No resume versions yet"
                description="Add a Markdown resume so applications can point at the version you used."
              />
            )}
          </ul>

          <ResumeForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cover-letter templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {templates.length === 0 ? (
            <p className="text-sm text-muted-foreground">No templates yet.</p>
          ) : (
            <ul className="space-y-3">
              {templates.map((template) => (
                <CoverLetterTemplateItem
                  key={template.id}
                  template={{
                    id: template.id,
                    name: template.name,
                    body: template.body,
                  }}
                />
              ))}
            </ul>
          )}
          <CoverLetterTemplateForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">CV and cover-letter files</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DocumentList documents={documents} />
          <DocumentForm defaultKind="CV" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Password</CardTitle>
        </CardHeader>
        <CardContent>
          <PasswordForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account backup</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Download a JSON backup of your profile, applications, interviews, contacts, companies,
            goals, reminders, and file list.
          </p>
          <a href="/api/account/export" className={cn(buttonVariants({ variant: "outline" }))}>
            Download backup
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Delete account</CardTitle>
        </CardHeader>
        <CardContent>
          <DeleteAccountForm />
        </CardContent>
      </Card>
    </div>
  );
}