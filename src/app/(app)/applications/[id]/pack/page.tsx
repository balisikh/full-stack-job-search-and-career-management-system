import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime } from "@/lib/format";
import { assessmentDisplayName } from "@/lib/assessment";
import { PREP_PROMPTS } from "@/lib/prep";
import { interviewPlaceParts } from "@/lib/interview-details";
import { PageHeading } from "@/components/page-heading";
import { PrintButton } from "@/components/print-button";
import { MarkdownPreview } from "@/components/markdown-preview";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function InterviewPackPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const application = await prisma.application.findFirst({
    where: { id, userId: user.id },
    include: {
      company: true,
      contacts: { orderBy: { name: "asc" } },
      resumeVersion: true,
      interviews: { orderBy: { scheduledAt: "asc" } },
      prepNotes: true,
      documents: {
        orderBy: { createdAt: "desc" },
        select: { id: true, originalName: true, kind: true },
      },
    },
  });
  if (!application) notFound();

  const answers = Object.fromEntries(application.prepNotes.map((note) => [note.promptKey, note.body]));
  const hasAssessment = Boolean(
    application.assessmentType ||
      application.assessmentUrl ||
      application.assessmentNotes ||
      application.assessmentDeadline,
  );

  return (
    <article className="space-y-8 print:space-y-4">
      <PageHeading
        title={application.title}
        description={`${application.company.name} · interview pack`}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <PrintButton label="Print pack" />
            <Link href={`/applications/${application.id}`} className={cn(buttonVariants({ variant: "outline" }))}>
              Back to application
            </Link>
          </div>
        }
      />

      <section>
        <h2 className="text-lg font-semibold">Job</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {[application.location, application.jobUrl].filter(Boolean).join(" · ") || "No location or job URL saved."}
        </p>
        {application.description ? (
          <pre className="mt-3 whitespace-pre-wrap text-sm">{application.description}</pre>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">No job description saved.</p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Resume</h2>
        {application.resumeVersion ? (
          <div className="mt-3">
            <p className="mb-2 text-sm font-medium">{application.resumeVersion.name}</p>
            <MarkdownPreview content={application.resumeVersion.content} className="max-h-none" />
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No resume version linked.</p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Cover letter</h2>
        {application.coverLetter ? (
          <pre className="mt-3 whitespace-pre-wrap text-sm">{application.coverLetter}</pre>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No cover letter saved.</p>
        )}
        {application.documents.length > 0 ? (
          <ul className="mt-3 space-y-1 text-sm">
            {application.documents.map((document) => (
              <li key={document.id}>
                <a href={`/api/documents/${document.id}`} className="underline">
                  {document.originalName}
                </a>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Contacts</h2>
        {application.contacts.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No contacts linked to this application.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {application.contacts.map((contact) => (
              <li key={contact.id}>
                <span className="font-medium">{contact.name}</span>
                {[contact.role, contact.email, contact.phone].filter(Boolean).length > 0
                  ? ` · ${[contact.role, contact.email, contact.phone].filter(Boolean).join(" · ")}`
                  : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold">Prep notes</h2>
        <div className="mt-3 space-y-4">
          {PREP_PROMPTS.map((prompt) => (
            <div key={prompt.key}>
              <h3 className="text-sm font-medium">{prompt.label}</h3>
              <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                {answers[prompt.key]?.trim() || "Not written yet."}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Interviews</h2>
        {application.interviews.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No interviews scheduled.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {application.interviews.map((interview) => (
              <li key={interview.id}>
                {formatUkDateTime(interview.scheduledAt)}
                {interview.type ? ` · ${interview.type}` : ""}
                {interviewPlaceParts(interview).length > 0
                  ? ` · ${interviewPlaceParts(interview).join(" · ")}`
                  : ""}
              </li>
            ))}
          </ul>
        )}
      </section>

      {hasAssessment ? (
        <section>
          <h2 className="text-lg font-semibold">Assessment</h2>
          <p className="mt-2 text-sm">
            {assessmentDisplayName(application.assessmentType)}
            {application.assessmentDeadline ? ` · ${formatUkDateTime(application.assessmentDeadline)}` : ""}
          </p>
          {application.assessmentUrl ? (
            <p className="mt-1 text-sm">
              <a href={application.assessmentUrl} className="underline">
                {application.assessmentUrl}
              </a>
            </p>
          ) : null}
          {application.assessmentNotes ? (
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{application.assessmentNotes}</p>
          ) : null}
        </section>
      ) : null}
    </article>
  );
}
