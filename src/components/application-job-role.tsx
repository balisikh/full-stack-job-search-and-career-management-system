import Link from "next/link";
import type { EmploymentType, Workplace } from "@prisma/client";
import { parseApplicationRoleDetails } from "@/lib/application-role";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ApplicationJobRoleProps = {
  location: string | null;
  salaryNotes: string | null;
  employmentType: EmploymentType | null;
  workplace: Workplace | null;
  jobUrl: string | null;
  description: string | null;
};

export function ApplicationJobRole({
  location,
  salaryNotes,
  employmentType,
  workplace,
  jobUrl,
  description,
}: ApplicationJobRoleProps) {
  const role = parseApplicationRoleDetails(description);
  const hasJobFacts = Boolean(location || salaryNotes || employmentType || workplace || jobUrl);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">About the job</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {hasJobFacts ? (
            <div className="flex flex-wrap gap-2">
              {location ? <Badge variant="secondary">{location}</Badge> : null}
              {workplace ? <Badge variant="secondary">{WORKPLACE_LABELS[workplace]}</Badge> : null}
              {employmentType ? (
                <Badge variant="secondary">{EMPLOYMENT_TYPE_LABELS[employmentType]}</Badge>
              ) : null}
              {salaryNotes ? <Badge variant="secondary">{salaryNotes}</Badge> : null}
            </div>
          ) : (
            <p className="text-muted-foreground">No location, workplace, or salary saved yet.</p>
          )}
          {role.summary ? <p>{role.summary}</p> : null}
          {jobUrl ? (
            <p>
              <Link href={jobUrl} className="underline" target="_blank" rel="noreferrer">
                Open job posting
              </Link>
            </p>
          ) : null}
          {!hasJobFacts && !role.summary ? (
            <p className="text-muted-foreground">
              Add the posting details in the form below so this application records the job.
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">About the role</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {role.experience ? (
            <div>
              <p className="font-medium">Experience</p>
              <p className="mt-1 text-muted-foreground">{role.experience}</p>
            </div>
          ) : null}
          {role.skills.length > 0 ? (
            <div>
              <p className="font-medium">Skills</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {role.skills.map((skill) => (
                  <li key={skill}>
                    <Badge variant="secondary">{skill}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {role.duties.length > 0 ? (
            <div>
              <p className="font-medium">Duties</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {role.duties.map((duty) => (
                  <li key={duty}>{duty}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {role.responsibilities.length > 0 ? (
            <div>
              <p className="font-medium">Responsibilities</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {role.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {!role.experience &&
          role.skills.length === 0 &&
          role.duties.length === 0 &&
          role.responsibilities.length === 0 ? (
            <p className="text-muted-foreground">
              {role.summary
                ? "This posting does not list experience, skills, duties, or responsibilities yet."
                : "Add experience, skills, duties, and responsibilities in the description below."}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
