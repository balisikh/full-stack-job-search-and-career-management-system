import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { catalogJobToWebJob } from "@/lib/catalog-jobs";
import { formatWebJobDescription, getWebJob } from "@/lib/web-jobs";
import { matchSkills } from "@/lib/tech";
import { jobMatchesTargetRoles } from "@/lib/target-roles";
import { PageHeading } from "@/components/page-heading";
import { SaveJobButton } from "@/components/save-job-button";
import { DeleteCatalogJobButton } from "@/components/delete-catalog-job-button";
import { CatalogJobForm } from "@/components/catalog-job-form";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const user = await requireUser();
  const { slug } = await params;
  const catalogJob = getWebJob(slug);
  const ownedJob = catalogJob
    ? null
    : await prisma.catalogJob.findFirst({
        where: { userId: user.id, slug },
      });
  const job = catalogJob ?? (ownedJob ? catalogJobToWebJob(ownedJob) : null);
  if (!job) notFound();

  const existing = await prisma.application.findFirst({
    where: {
      userId: user.id,
      title: { equals: job.title, mode: "insensitive" },
      company: { name: { equals: job.company, mode: "insensitive" } },
    },
    select: { id: true },
  });
  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: { skills: true, targetRoles: true },
  });
  const skills = profile?.skills ?? [];
  const match = matchSkills(skills, formatWebJobDescription(job));
  const targetRole = jobMatchesTargetRoles(job.title, profile?.targetRoles ?? []);

  return (
    <div className="space-y-6">
      <PageHeading
        title={job.title}
        description={`${job.company} · ${job.location}`}
        actions={
          <div className="flex flex-wrap gap-2">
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
            {existing ? (
              <Link
                href={`/applications/${existing.id}`}
                className={cn(buttonVariants({ variant: "default" }))}
              >
                Open application
              </Link>
            ) : (
              <SaveJobButton slug={job.slug} />
            )}
            {ownedJob ? <DeleteCatalogJobButton jobId={ownedJob.id} /> : null}
          </div>
        }
      />

      <p className="text-sm">
        <Link href="/jobs" className="underline">
          Back to jobs
        </Link>
      </p>

      <div className="flex flex-wrap gap-2 text-sm">
        {ownedJob ? <Badge variant="secondary">Your job</Badge> : null}
        {targetRole ? <Badge variant="secondary">Target role</Badge> : null}
        <Badge variant="secondary">{WORKPLACE_LABELS[job.workplace]}</Badge>
        <Badge variant="secondary">{EMPLOYMENT_TYPE_LABELS[job.employmentType]}</Badge>
        <Badge variant="secondary">{job.salaryNotes}</Badge>
        {skills.length > 0 ? (
          <Badge variant="secondary">{match.score}% match</Badge>
        ) : (
          <Link href="/profile" className="text-sm underline">
            Add skills to see your match
          </Link>
        )}
      </div>
      {skills.length > 0 && match.missing.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Missing from your profile: {match.missing.join(", ")}
        </p>
      )}

      <p>{job.summary}</p>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Experience</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm">{job.experience}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Skills</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-wrap gap-1.5">
            {job.skills.map((skill) => (
              <li key={skill}>
                <Badge variant="secondary">{skill}</Badge>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Duties</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {job.duties.map((duty) => (
              <li key={duty}>{duty}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Responsibilities</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {job.responsibilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {ownedJob ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Edit this catalog job</CardTitle>
          </CardHeader>
          <CardContent>
            <CatalogJobForm
              job={{
                id: ownedJob.id,
                title: ownedJob.title,
                company: ownedJob.company,
                location: ownedJob.location,
                workplace: ownedJob.workplace,
                employmentType: ownedJob.employmentType,
                salaryNotes: ownedJob.salaryNotes,
                experience: ownedJob.experience,
                skills: ownedJob.skills,
                duties: ownedJob.duties,
                responsibilities: ownedJob.responsibilities,
                summary: ownedJob.summary,
                applyUrl: ownedJob.applyUrl,
              }}
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
