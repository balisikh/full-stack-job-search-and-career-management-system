import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import {
  updateProfile,
  createResumeVersion,
  setActiveResume,
} from "@/app/actions/profile";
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
          <form action={updateProfile} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="headline">Headline</Label>
              <Input id="headline" name="headline" defaultValue={profile?.headline ?? ""} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="summary">Summary</Label>
              <Textarea id="summary" name="summary" rows={5} defaultValue={profile?.summary ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="linkedInUrl">LinkedIn</Label>
              <Input
                id="linkedInUrl"
                name="linkedInUrl"
                type="url"
                defaultValue={profile?.linkedInUrl ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="githubUrl">GitHub</Label>
              <Input
                id="githubUrl"
                name="githubUrl"
                type="url"
                defaultValue={profile?.githubUrl ?? ""}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="websiteUrl">Website</Label>
              <Input
                id="websiteUrl"
                name="websiteUrl"
                type="url"
                defaultValue={profile?.websiteUrl ?? ""}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="skills">Skills (comma-separated)</Label>
              <Input
                id="skills"
                name="skills"
                defaultValue={profile?.skills.join(", ") ?? ""}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="targetRoles">Target roles (comma-separated)</Label>
              <Input
                id="targetRoles"
                name="targetRoles"
                defaultValue={profile?.targetRoles.join(", ") ?? ""}
              />
            </div>
            <Button type="submit" className="w-fit">
              Save profile
            </Button>
          </form>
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
              <p className="text-sm text-muted-foreground">No resume versions yet.</p>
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