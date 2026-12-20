import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { getWebJob } from "@/lib/web-jobs";
import { PageHeading } from "@/components/page-heading";
import { SaveJobButton } from "@/components/save-job-button";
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
  const job = getWebJob(slug);
  if (!job) notFound();

  const existing = await prisma.application.findFirst({
    where: {
      userId: user.id,
      title: { equals: job.title, mode: "insensitive" },
      company: { name: { equals: job.company, mode: "insensitive" } },
    },
    select: { id: true },
  });

  return (
    <div className="space-y-6">
      <PageHeading
        title={job.title}
        description={`${job.company} · ${job.location}`}
        actions={
          existing ? (
            <Link
              href={`/applications/${existing.id}`}
              className={cn(buttonVariants({ variant: "default" }))}
            >
              Open application
            </Link>
          ) : (
            <SaveJobButton slug={job.slug} />
          )
        }
      />

      <p className="text-sm">
        <Link href="/jobs" className="underline">
          Back to jobs
        </Link>
      </p>

      <div className="flex flex-wrap gap-2 text-sm">
        <Badge variant="secondary">{WORKPLACE_LABELS[job.workplace]}</Badge>
        <Badge variant="secondary">{EMPLOYMENT_TYPE_LABELS[job.employmentType]}</Badge>
        <Badge variant="secondary">{job.salaryNotes}</Badge>
      </div>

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
    </div>
  );
}
