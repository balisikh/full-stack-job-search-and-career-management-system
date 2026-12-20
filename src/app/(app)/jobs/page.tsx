import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { WEB_JOB_TITLES, filterWebJobs, formatWebJobDescription } from "@/lib/web-jobs";
import { matchSkills } from "@/lib/tech";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WORKPLACE_LABELS } from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";
import { cn } from "@/lib/utils";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; role?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const role = typeof params.role === "string" ? params.role.trim() : "";
  const jobs = filterWebJobs(q, role);
  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: { skills: true },
  });
  const skills = profile?.skills ?? [];
  const ranked = jobs
    .map((job) => ({
      job,
      match: matchSkills(skills, formatWebJobDescription(job)),
    }))
    .sort((a, b) => (skills.length ? b.match.score - a.match.score : 0));

  const saved = await prisma.application.findMany({
    where: { userId: user.id },
    select: { id: true, title: true, company: { select: { name: true } } },
  });
  const savedKeys = new Map(
    saved.map((application) => [
      `${application.company.name.toLowerCase()}::${application.title.toLowerCase()}`,
      application.id,
    ]),
  );

  return (
    <div>
      <PageHeading
        title="Jobs"
        description="UK web development roles with the skills, experience, duties, and responsibilities for each posting."
      />

      <form role="search" className="mb-6 flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Title, company, skill, or duty"
          />
        </div>
        <div className="min-w-52 space-y-1.5">
          <Label htmlFor="role">Role</Label>
          <select id="role" name="role" defaultValue={role} className={selectClass}>
            <option value="">All web roles</option>
            {WEB_JOB_TITLES.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit">Filter</Button>
      </form>

      {skills.length === 0 ? (
        <p className="mb-4 text-sm text-muted-foreground">
          Add your skills on{" "}
          <Link href="/profile" className="underline">
            Profile
          </Link>{" "}
          to rank these roles by match.
        </p>
      ) : (
        <p className="mb-4 text-sm text-muted-foreground">
          Ranked by how closely each role matches your profile skills.
        </p>
      )}

      {ranked.length === 0 ? (
        <EmptyState
          title="No matching jobs"
          description="Clear the filters or search for another web development role."
          actionHref="/jobs"
          actionLabel="Show all jobs"
        />
      ) : (
        <div className="grid gap-4">
          {ranked.map(({ job, match }) => {
            const savedId = savedKeys.get(
              `${job.company.toLowerCase()}::${job.title.toLowerCase()}`,
            );
            return (
              <Card key={job.slug}>
                <CardHeader className="gap-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-lg">
                        <Link href={`/jobs/${job.slug}`} className="hover:underline">
                          {job.title}
                        </Link>
                      </CardTitle>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {job.company} · {job.location} · {WORKPLACE_LABELS[job.workplace]}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{job.salaryNotes}</p>
                      {skills.length > 0 && (
                        <p className="mt-1 text-xs text-muted-foreground">{match.score}% match</p>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm">{job.summary}</p>
                  <p className="text-sm text-muted-foreground">{job.experience}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/jobs/${job.slug}`}
                      className={cn(buttonVariants({ variant: "outline" }))}
                    >
                      View duties
                    </Link>
                    {savedId ? (
                      <Link
                        href={`/applications/${savedId}`}
                        className={cn(buttonVariants({ variant: "default" }))}
                      >
                        Open application
                      </Link>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
