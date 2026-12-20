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
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { deleteCoverLetterTemplate } from "@/app/actions/templates";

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
                <li key={template.id} className="rounded-lg border p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-medium">{template.name}</p>
                    <ConfirmDeleteButton
                      action={async () => {
                        "use server";
                        await deleteCoverLetterTemplate(template.id);
                      }}
                      confirmMessage={`Delete ${template.name}?`}
                    />
                  </div>
                  <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                    {template.body}
                  </pre>
                </li>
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
    </div>
  );
}