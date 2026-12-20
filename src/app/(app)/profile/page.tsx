import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { createResumeVersion, setActiveResume } from "@/app/actions/profile";
import { ProfileForm } from "@/components/profile-form";
import { EmptyState } from "@/components/empty-state";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function ProfilePage() {
  const user = await requireUser();
  const [profile, resumes] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id } }),
    prisma.resumeVersion.findMany({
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
              <li key={r.id} className="rounded-md border p-4">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="font-medium">{r.name}</span>
                  {r.isActive && <Badge>Active</Badge>}
                  {!r.isActive && (
                    <form action={setActiveResume.bind(null, r.id)}>
                      <Button type="submit" variant="outline" size="sm">
                        Set active
                      </Button>
                    </form>
                  )}
                </div>
                <pre className="max-h-40 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                  {r.content}
                </pre>
              </li>
            ))}
            {resumes.length === 0 && (
              <EmptyState
                title="No resume versions yet"
                description="Add a Markdown resume so applications can point at the version you used."
              />
            )}
          </ul>

          <form action={createResumeVersion} className="space-y-4 border-t pt-4">
            <div className="space-y-2">
              <Label htmlFor="name">Version name</Label>
              <Input id="name" name="name" required placeholder="e.g. Full-stack — shortened" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Markdown content</Label>
              <Textarea id="content" name="content" rows={10} required />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="isActive" value="true" />
              Set as active resume
            </label>
            <Button type="submit">Add resume version</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}