import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { WEB_JOB_TITLES, WEB_JOBS, filterWebJobs, formatWebJobDescription } from "@/lib/web-jobs";
import { catalogJobToWebJob, pipelineJobKey } from "@/lib/catalog-jobs";
import { matchSkills } from "@/lib/tech";
import { jobMatchesTargetRoles } from "@/lib/target-roles";
import { maxSalary, salaryMeetsTarget } from "@/lib/salary";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WORKPLACE_LABELS, WORKPLACES } from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";
import { cn } from "@/lib/utils";
import { CatalogJobForm } from "@/components/catalog-job-form";
import { DeleteCatalogJobButton } from "@/components/delete-catalog-job-button";
import { SaveJobButton } from "@/components/save-job-button";

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    role?: string;
    workplace?: string;
    minSalary?: string;
    minMatch?: string;
    hideSaved?: string;
    targetOnly?: string;
  }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const role = typeof params.role === "string" ? params.role.trim() : "";
  const workplace = WORKPLACES.find((place) => place === params.workplace) ?? "";
  const minSalaryValue = Number(typeof params.minSalary === "string" ? params.minSalary : "");
  const minSalary = Number.isFinite(minSalaryValue) && minSalaryValue > 0 ? minSalaryValue : 0;
  const minMatchValue = Number(typeof params.minMatch === "string" ? params.minMatch : "");
  const minMatch = Number.isFinite(minMatchValue) && minMatchValue > 0 ? minMatchValue : 0;
  const hideSaved = params.hideSaved === "1";
  const targetOnly = params.targetOnly === "1";
  const [profile, saved, catalogJobs] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: { skills: true, targetSalary: true, targetRoles: true },
    }),
    prisma.application.findMany({
      where: { userId: user.id },
      select: { id: true, title: true, company: { select: { name: true } } },
    }),
    prisma.catalogJob.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const customJobs = catalogJobs.map(catalogJobToWebJob);
  const customIds = new Map(catalogJobs.map((job) => [job.slug, job.id]));
  const jobs = filterWebJobs(q, role, workplace, minSalary, [...customJobs, ...WEB_JOBS]);
  const skills = profile?.skills ?? [];
  const targetSalary = profile?.targetSalary ?? 0;
  const targetRoles = profile?.targetRoles ?? [];
  const savedKeys = new Map(
    saved.map((application) => [pipelineJobKey(application.company.name, application.title), application.id]),
  );
  const roleOptions = [...new Set([...WEB_JOB_TITLES, ...customJobs.map((job) => job.title)])];
  const ranked = jobs
    .map((job) => ({
      job,
      match: matchSkills(skills, formatWebJobDescription(job)),
      meetsTarget: targetSalary > 0 ? salaryMeetsTarget(job.salaryNotes, targetSalary) : null,
      targetRole: jobMatchesTargetRoles(job.title, targetRoles),
    }))
    .filter((item) => !minMatch || (skills.length > 0 && item.match.score >= minMatch))
    .filter((item) => !hideSaved || !savedKeys.has(pipelineJobKey(item.job.company, item.job.title)))
    .filter((item) => !targetOnly || item.targetRole)
    .sort((a, b) => {
      if (targetRoles.length && a.targetRole !== b.targetRole) {
        return Number(b.targetRole) - Number(a.targetRole);
      }
      if (skills.length && b.match.score !== a.match.score) return b.match.score - a.match.score;
      if (targetSalary > 0) {
        const meetDiff = Number(b.meetsTarget) - Number(a.meetsTarget);
        if (meetDiff) return meetDiff;
        return (maxSalary(b.job.salaryNotes) ?? 0) - (maxSalary(a.job.salaryNotes) ?? 0);
      }
      return 0;
    });
  const filtered = Boolean(q || role || workplace || minSalary || minMatch || hideSaved || targetOnly);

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
            {roleOptions.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="workplace">Workplace</Label>
          <select
            id="workplace"
            name="workplace"
            defaultValue={workplace}
            className={`${selectClass} w-auto`}
          >
            <option value="">All workplaces</option>
            {WORKPLACES.map((place) => (
              <option key={place} value={place}>
                {WORKPLACE_LABELS[place]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="minSalary">Minimum salary</Label>
          <Input
            id="minSalary"
            name="minSalary"
            type="number"
            min={0}
            step={1000}
            defaultValue={minSalary || ""}
            placeholder="e.g. 40000"
            className="w-36"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="minMatch">Minimum match</Label>
          <Input
            id="minMatch"
            name="minMatch"
            type="number"
            min={0}
            max={100}
            step={5}
            defaultValue={minMatch || ""}
            placeholder="e.g. 50"
            className="w-28"
          />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="hideSaved" value="1" defaultChecked={hideSaved} />
          Hide jobs already in the pipeline
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="targetOnly" value="1" defaultChecked={targetOnly} />
          Target roles only
        </label>
        <Button type="submit">Filter</Button>
        {filtered && (
          <Link href="/jobs" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Add a job to your catalog</CardTitle>
        </CardHeader>
        <CardContent>
          <CatalogJobForm />
        </CardContent>
      </Card>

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
          {targetSalary > 0
            ? `Ranked by how closely each role matches your profile skills, then by whether the salary meets your £${targetSalary.toLocaleString("en-GB")} target.`
            : "Ranked by how closely each role matches your profile skills."}
          {targetRoles.length > 0 ? " Target roles are listed first." : ""}
        </p>
      )}
      {targetRoles.length === 0 ? (
        <p className="mb-4 text-sm text-muted-foreground">
          Add target roles on{" "}
          <Link href="/profile" className="underline">
            Profile
          </Link>{" "}
          to rank those titles first.
        </p>
      ) : null}
      {targetSalary === 0 ? (
        <p className="mb-4 text-sm text-muted-foreground">
          Add a target salary on{" "}
          <Link href="/profile" className="underline">
            Profile
          </Link>{" "}
          to rank roles that meet it.
        </p>
      ) : null}

      {minMatch > 0 && skills.length === 0 ? (
        <p className="mb-4 text-sm text-muted-foreground">
          Add profile skills before filtering by match score.
        </p>
      ) : null}

      {ranked.length === 0 ? (
        <EmptyState
          title="No matching jobs"
          description="Clear the filters or search for another web development role."
          actionHref="/jobs"
          actionLabel="Show all jobs"
        />
      ) : (
        <div className="grid gap-4">
          {ranked.map(({ job, match, meetsTarget, targetRole }) => {
            const savedId = savedKeys.get(pipelineJobKey(job.company, job.title));
            const customId = customIds.get(job.slug);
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
                      {meetsTarget != null ? (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {meetsTarget ? "Meets target salary" : "Below target salary"}
                        </p>
                      ) : null}
                      {targetRole ? (
                        <p className="mt-1 text-xs text-muted-foreground">Target role</p>
                      ) : null}
                      {customId ? (
                        <p className="mt-1 text-xs text-muted-foreground">Your job</p>
                      ) : null}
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
                    {job.applyUrl ? (
                      <a
                        href={job.applyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={cn(buttonVariants({ variant: "outline" }))}
                      >
                        Apply
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : null}
                    {savedId ? (
                      <Link
                        href={`/applications/${savedId}`}
                        className={cn(buttonVariants({ variant: "default" }))}
                      >
                        Open application
                      </Link>
                    ) : (
                      <SaveJobButton slug={job.slug} />
                    )}
                    {customId ? (
                      <Link
                        href={`/jobs/${job.slug}`}
                        className={cn(buttonVariants({ variant: "outline" }))}
                      >
                        Edit job
                      </Link>
                    ) : null}
                    {customId ? <DeleteCatalogJobButton jobId={customId} /> : null}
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
