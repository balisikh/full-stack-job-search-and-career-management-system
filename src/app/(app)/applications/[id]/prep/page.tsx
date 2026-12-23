import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { matchSkills } from "@/lib/tech";
import { formatUkDateTime } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { PrepForm } from "@/components/prep-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DocumentList } from "@/components/document-list";
import { fillPrepFromPosting } from "@/app/actions/prep";
import { fillEmptyPrepNotes } from "@/lib/prep-fill";
import { Button } from "@/components/ui/button";
import { MarkdownPreview } from "@/components/markdown-preview";

export default async function InterviewPrepPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const application = await prisma.application.findFirst({
    where: { id, userId: user.id },
    include: {
      company: { include: { contacts: { orderBy: { name: "asc" } } } },
      resumeVersion: true,
      interviews: { orderBy: { scheduledAt: "asc" } },
      prepNotes: true,
      documents: {
        orderBy: { createdAt: "desc" },
        select: { id: true, originalName: true, kind: true, sizeBytes: true },
      },
    },
  });
  if (!application) notFound();

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: { skills: true },
  });
  const match = matchSkills(profile?.skills ?? [], application.description ?? "");
  if (application.prepNotes.length === 0 && application.description?.trim()) {
    await fillEmptyPrepNotes(user.id, application.id);
    application.prepNotes = await prisma.prepNote.findMany({
      where: { applicationId: application.id, userId: user.id },
    });
  }
  const answers = Object.fromEntries(application.prepNotes.map((note) => [note.promptKey, note.body]));

  return (
    <div className="space-y-6">
      <PageHeading
        title={`Prep: ${application.title}`}
        description={`${application.company.name} · interview pack`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/applications/${application.id}/pack`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Interview pack
            </Link>
            <Link
              href={`/applications/${application.id}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Back to application
            </Link>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Interviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {application.interviews.length === 0 && (
              <p className="text-muted-foreground">No interviews scheduled yet.</p>
            )}
            {application.interviews.map((interview) => (
              <div key={interview.id} className="space-y-1">
                <p>
                  {formatUkDateTime(interview.scheduledAt)}
                  {interview.type ? ` · ${interview.type}` : ""}
                  {interview.interviewer ? ` · ${interview.interviewer}` : ""}
                  {interview.location ? ` · ${interview.location}` : ""}
                  {interview.notes ? ` · ${interview.notes}` : ""}
                </p>
                {interview.meetingUrl && (
                  <p>
                    <a
                      href={interview.meetingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline"
                    >
                      Join meeting
                    </a>
                  </p>
                )}
                {interview.debriefNextStep && (
                  <p className="text-muted-foreground">Next step: {interview.debriefNextStep}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Company and contacts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p className="whitespace-pre-wrap text-muted-foreground">
              {application.company.notes ?? "No company notes yet."}
            </p>
            {application.company.contacts.length === 0 ? (
              <p className="text-muted-foreground">No contacts linked to this company.</p>
            ) : (
              <ul className="space-y-1">
                {application.company.contacts.map((contact) => (
                  <li key={contact.id}>
                    {contact.name}
                    {contact.role ? ` · ${contact.role}` : ""}
                    {contact.email ? ` · ${contact.email}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Resume used</CardTitle>
          </CardHeader>
          <CardContent>
            {application.resumeVersion ? (
              <>
                <p className="mb-2 text-sm font-medium">{application.resumeVersion.name}</p>
                <MarkdownPreview content={application.resumeVersion.content} className="max-h-48" />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">No resume version linked.</p>
            )}
            {application.coverLetter && (
              <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                {application.coverLetter}
              </pre>
            )}
            <div className="mt-3">
              <DocumentList documents={application.documents} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Skills match</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              Score {match.score}% · {match.matched.length} matched · {match.missing.length} gaps
            </p>
            {match.missing.length > 0 ? (
              <p className="text-muted-foreground">Gaps: {match.missing.join(", ")}</p>
            ) : (
              <p className="text-muted-foreground">No skill gaps detected from the posting.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">STAR prompts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action={fillPrepFromPosting.bind(null, application.id)}>
            <Button type="submit" variant="outline" size="sm">
              Fill empty notes from the posting
            </Button>
          </form>
          <PrepForm applicationId={application.id} answers={answers} />
        </CardContent>
      </Card>
    </div>
  );
}
