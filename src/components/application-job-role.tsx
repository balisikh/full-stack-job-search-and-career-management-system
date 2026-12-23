import Link from "next/link";
import type { EmploymentType, Workplace } from "@prisma/client";
import { parseApplicationRoleDetails } from "@/lib/application-role";
import {
  parseJobPostingLayout,
  type JobPostingBlock,
  type JobPostingSection,
} from "@/lib/job-posting-layout";
import {
  EMPLOYMENT_TYPE_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/constants";
import { formatSalaryRange } from "@/lib/salary";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ApplicationJobRoleProps = {
  location: string | null;
  salaryNotes: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  employmentType: EmploymentType | null;
  workplace: Workplace | null;
  jobUrl: string | null;
  description: string | null;
};

function fallbackSections({
  location,
  salaryNotes,
  salaryMin,
  salaryMax,
  employmentType,
  workplace,
  description,
}: ApplicationJobRoleProps): JobPostingSection[] {
  const role = parseApplicationRoleDetails(description);
  const salaryLabel =
    salaryMin != null || salaryMax != null
      ? formatSalaryRange(salaryMin, salaryMax)
      : salaryNotes;
  const sections: JobPostingSection[] = [
    {
      heading: "About the job",
      blocks: [
        ...(location ? [{ type: "meta" as const, label: "Location", value: location }] : []),
        ...(workplace
          ? [{ type: "meta" as const, label: "Workplace", value: WORKPLACE_LABELS[workplace] }]
          : []),
        ...(employmentType
          ? [
              {
                type: "meta" as const,
                label: "Employment type",
                value: EMPLOYMENT_TYPE_LABELS[employmentType],
              },
            ]
          : []),
        ...(salaryLabel ? [{ type: "meta" as const, label: "Salary", value: salaryLabel }] : []),
      ],
    },
  ];

  if (role.summary) {
    sections.push({
      heading: "The Role",
      blocks: [{ type: "paragraph", text: role.summary }],
    });
  }
  if (role.experience || role.skills.length > 0) {
    sections.push({
      heading: "What we're looking for",
      blocks: [
        ...(role.experience
          ? [{ type: "item" as const, text: `Experience: ${role.experience}` }]
          : []),
        ...role.skills.map((skill) => ({ type: "item" as const, text: skill })),
      ],
    });
  }
  if (role.duties.length > 0) {
    sections.push({
      heading: "Duties",
      blocks: role.duties.map((duty) => ({ type: "item", text: duty })),
    });
  }
  if (role.responsibilities.length > 0) {
    sections.push({
      heading: "Responsibilities",
      blocks: role.responsibilities.map((item) => ({ type: "item", text: item })),
    });
  }
  return sections;
}

function PostingBlocks({ blocks }: { blocks: JobPostingBlock[] }) {
  const items = blocks.filter((block) => block.type === "item");
  const rest = blocks.filter((block) => block.type !== "item");

  return (
    <div className="space-y-3">
      {rest.map((block, index) =>
        block.type === "meta" ? (
          <p key={`${block.label}-${index}`}>
            <span className="font-medium">{block.label}:</span> {block.value}
          </p>
        ) : (
          <p key={`${block.text}-${index}`} className="leading-6">
            {block.text}
          </p>
        ),
      )}
      {items.length > 0 ? (
        <ul className="list-disc space-y-2 pl-5">
          {items.map((block) => (
            <li key={block.text}>{block.text}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function ApplicationJobRole({
  location,
  salaryNotes,
  salaryMin,
  salaryMax,
  employmentType,
  workplace,
  jobUrl,
  description,
}: ApplicationJobRoleProps) {
  const layout = parseJobPostingLayout(description);
  const role = parseApplicationRoleDetails(description);
  const sections = layout.fullPosting
    ? layout.sections
    : fallbackSections({
        location,
        salaryNotes,
        salaryMin,
        salaryMax,
        employmentType,
        workplace,
        jobUrl,
        description,
      });
  const hasContent = sections.some((section) => section.blocks.length > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">About the job</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 text-sm">
          {layout.fullPosting && location && !layout.location ? (
            <p>
              <span className="font-medium">Location:</span> {location}
            </p>
          ) : null}
          {hasContent ? (
            sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                {section.heading !== "About the job" ? (
                  <h3 className="text-base font-semibold">{section.heading}</h3>
                ) : null}
                <PostingBlocks blocks={section.blocks} />
              </section>
            ))
          ) : (
            <p className="text-muted-foreground">
              Paste the full posting in the form below so About the job can show the original sections.
            </p>
          )}
          {jobUrl ? (
            <p>
              <Link href={jobUrl} className="underline" target="_blank" rel="noreferrer">
                Open job posting
              </Link>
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
              Add experience, skills, duties, and responsibilities in the form below.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
