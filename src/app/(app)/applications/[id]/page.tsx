import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import { updateApplication, deleteApplication } from "@/app/actions/applications";
import { PageHeading } from "@/components/page-heading";
import { ApplicationForm } from "@/components/application-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatUkDateTime, toDatetimeLocal } from "@/lib/format";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { StatusForm } from "@/components/status-form";
import { InterviewForm } from "@/components/interview-form";
import { InterviewItem } from "@/components/interview-item";
import { NoteForm } from "@/components/note-form";
import { NoteItem } from "@/components/note-item";
import { DocumentForm } from "@/components/document-form";
import { DocumentList } from "@/components/document-list";

export default async function ApplicationDetailPage({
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
      statusChanges: { orderBy: { changedAt: "desc" } },
      interviews: { orderBy: { scheduledAt: "asc" } },
      noteRecords: { orderBy: { createdAt: "desc" } },
      documents: {
        orderBy: { createdAt: "desc" },
        select: { id: true, originalName: true, kind: true, sizeBytes: true },
      },
    },
  });

  if (!application) notFound();

  const [resumes, templates] = await Promise.all([
    prisma.resumeVersion.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true },
    }),
    prisma.coverLetterTemplate.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
      select: { id: true, name: true, body: true },
    }),
  ]);

  const boundUpdate = updateApplication.bind(null, id);

  return (
    <div className="space-y-8">
      <PageHeading
        title={application.title}
        description={application.company.name}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/applications/${id}/prep`}
              className="inline-flex h-8 items-center rounded-lg border px-3 text-sm font-medium hover:bg-muted"
            >
              Interview prep
            </Link>
            <ConfirmDeleteButton
              action={deleteApplication.bind(null, id)}
              confirmMessage={`Delete ${application.title}? This cannot be undone.`}
            />
          </div>
        }
      />

      <div className="flex flex-wrap items-end gap-3">
        <Badge>{APPLICATION_STATUS_LABELS[application.status]}</Badge>
        <StatusForm
          applicationId={application.id}
          status={application.status}
          rejectionReason={application.rejectionReason}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ApplicationForm
            action={boundUpdate}
            resumes={resumes}
            templates={templates}
            submitLabel="Update application"
            defaults={{
              title: application.title,
              companyName: application.company.name,
              description: application.description ?? "",
              jobUrl: application.jobUrl ?? "",
              location: application.location ?? "",
              salaryNotes: application.salaryNotes ?? "",
              employmentType: application.employmentType ?? "",
              workplace: application.workplace ?? "",
              noticePeriod: application.noticePeriod ?? "",
              sponsorship: application.sponsorship ?? "",
              rightToWork:
                application.rightToWork == null ? "" : application.rightToWork ? "true" : "false",
              commute: application.commute ?? "",
              offerSalary: application.offerSalary ?? "",
              offerNotes: application.offerNotes ?? "",
              offerDeadline: toDatetimeLocal(application.offerDeadline),
              coverLetter: application.coverLetter ?? "",
              rejectionReason: application.rejectionReason ?? "",
              resumeVersionId: application.resumeVersionId ?? "",
              followUpAt: toDatetimeLocal(application.followUpAt),
            }}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Interviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm">
              {application.interviews.map((i) => (
                <InterviewItem
                  key={i.id}
                  interview={{
                    id: i.id,
                    scheduledAtLabel: formatUkDateTime(i.scheduledAt),
                    scheduledAtLocal: toDatetimeLocal(i.scheduledAt),
                    type: i.type,
                    notes: i.notes,
                    debriefQuestions: i.debriefQuestions,
                    debriefWentWell: i.debriefWentWell,
                    debriefNextStep: i.debriefNextStep,
                    debriefRating: i.debriefRating,
                  }}
                />
              ))}
              {application.interviews.length === 0 && (
                <p className="text-muted-foreground">No interviews yet.</p>
              )}
            </ul>
            <InterviewForm applicationId={application.id} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notes & history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm">
              {application.noteRecords.map((n) => (
                <NoteItem
                  key={n.id}
                  note={{
                    id: n.id,
                    body: n.body,
                    createdAtLabel: formatUkDateTime(n.createdAt),
                  }}
                />
              ))}
              {application.noteRecords.length === 0 && (
                <p className="text-muted-foreground">No notes yet.</p>
              )}
            </ul>
            <NoteForm applicationId={application.id} />
            <div className="border-t pt-4">
              <p className="mb-2 text-sm font-medium">Status history</p>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {application.statusChanges.map((s) => (
                  <li key={s.id}>
                    {formatUkDateTime(s.changedAt)} —{" "}
                    {s.fromStatus ? APPLICATION_STATUS_LABELS[s.fromStatus] : "New"} →{" "}
                    {APPLICATION_STATUS_LABELS[s.toStatus]}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">CV and cover-letter files</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <DocumentList documents={application.documents} />
          <DocumentForm applicationId={application.id} defaultKind="COVER_LETTER" />
        </CardContent>
      </Card>

      {application.jobUrl && (
        <p className="text-sm">
          <Link href={application.jobUrl} className="underline" target="_blank">
            Open job posting
          </Link>
        </p>
      )}
    </div>
  );
}