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
import { ApplicationContacts } from "@/components/application-contacts";
import { ApplicationJobRole } from "@/components/application-job-role";
import { ApplicationCompleteness } from "@/components/application-completeness";
import { matchSkills } from "@/lib/tech";
import { APPLICATION_SOURCE_LABELS } from "@/lib/application-source";
import { draftFollowUpEmail, draftThankYouEmail } from "@/lib/outreach-draft";
import { OutreachDrafts } from "@/components/outreach-drafts";
import { AttachDocumentForm } from "@/components/attach-document-form";
import { assessmentDisplayName } from "@/lib/assessment";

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
      contacts: { orderBy: { name: "asc" } },
    },
  });

  if (!application) notFound();

  const [resumes, templates, contacts, profile, account, libraryDocuments] = await Promise.all([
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
    prisma.contact.findMany({
      where: { userId: user.id },
      include: { company: { select: { name: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: { skills: true },
    }),
    prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true },
    }),
    prisma.document.findMany({
      where: { userId: user.id, applicationId: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, originalName: true, kind: true },
    }),
  ]);
  const skills = profile?.skills ?? [];
  const match = matchSkills(skills, application.description ?? "");
  const linkedIds = new Set(application.contacts.map((contact) => contact.id));
  const outreach = {
    applicantName: account?.name ?? "",
    title: application.title,
    company: application.company.name,
    contactName: application.contacts[0]?.name ?? null,
  };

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
            <Link
              href={`/applications/${id}/pack`}
              className="inline-flex h-8 items-center rounded-lg border px-3 text-sm font-medium hover:bg-muted"
            >
              Interview pack
            </Link>
            <ConfirmDeleteButton
              action={deleteApplication.bind(null, id)}
              confirmMessage={`Delete ${application.title}? This cannot be undone.`}
            />
          </div>
        }
      />

      <p className="text-sm">
        <Link href={`/companies/${application.companyId}`} className="underline">
          {application.company.name}
        </Link>
      </p>

      <div className="flex flex-wrap items-end gap-3">
        <Badge>{APPLICATION_STATUS_LABELS[application.status]}</Badge>
        {application.source && (
          <Badge variant="outline">{APPLICATION_SOURCE_LABELS[application.source]}</Badge>
        )}
        {(application.assessmentDeadline || application.assessmentType) && (
          <Badge variant="outline">
            {assessmentDisplayName(application.assessmentType)}
            {application.assessmentDeadline
              ? ` ${formatUkDateTime(application.assessmentDeadline)}`
              : ""}
          </Badge>
        )}
        <StatusForm
          applicationId={application.id}
          status={application.status}
          rejectionReason={application.rejectionReason}
        />
        {skills.length > 0 ? (
          <Badge variant="secondary">{match.score}% match</Badge>
        ) : (
          <Link href="/profile" className="text-sm underline">
            Add skills to see your match
          </Link>
        )}
      </div>
      {skills.length > 0 && match.missing.length > 0 ? (
        <p className="text-sm text-muted-foreground">
          Missing from your profile: {match.missing.join(", ")}
        </p>
      ) : null}

      <ApplicationCompleteness
        jobUrl={application.jobUrl}
        location={application.location}
        salaryNotes={application.salaryNotes}
        salaryMin={application.salaryMin}
        salaryMax={application.salaryMax}
        workplace={application.workplace}
        description={application.description}
        contactsCount={application.contacts.length}
        coverLetter={application.coverLetter}
        resumeVersionId={application.resumeVersionId}
        documentsCount={application.documents.length}
        noticePeriod={application.noticePeriod}
        sponsorship={application.sponsorship}
        rightToWork={application.rightToWork}
        commute={application.commute}
      />

      <ApplicationJobRole
        location={application.location}
        salaryNotes={application.salaryNotes}
        salaryMin={application.salaryMin}
        salaryMax={application.salaryMax}
        employmentType={application.employmentType}
        workplace={application.workplace}
        jobUrl={application.jobUrl}
        description={application.description}
      />

      {(application.assessmentType ||
        application.assessmentUrl ||
        application.assessmentNotes ||
        application.assessmentDeadline) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assessment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="font-medium">{assessmentDisplayName(application.assessmentType)}</span>
              {application.assessmentDeadline
                ? ` · ${formatUkDateTime(application.assessmentDeadline)}`
                : ""}
            </p>
            {application.assessmentUrl && (
              <p>
                <Link href={application.assessmentUrl} className="underline" target="_blank">
                  Open assessment
                </Link>
              </p>
            )}
            {application.assessmentNotes && (
              <p className="whitespace-pre-wrap text-muted-foreground">{application.assessmentNotes}</p>
            )}
          </CardContent>
        </Card>
      )}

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
              source: application.source ?? "",
              location: application.location ?? "",
              salaryNotes: application.salaryNotes ?? "",
              salaryMin: application.salaryMin ? String(application.salaryMin) : "",
              salaryMax: application.salaryMax ? String(application.salaryMax) : "",
              salaryExpected: application.salaryExpected ? String(application.salaryExpected) : "",
              employmentType: application.employmentType ?? "",
              workplace: application.workplace ?? "",
              noticePeriod: application.noticePeriod ?? "",
              sponsorship: application.sponsorship ?? "",
              rightToWork:
                application.rightToWork == null ? "" : application.rightToWork ? "true" : "false",
              commute: application.commute ?? "",
              offerSalary: application.offerSalary ?? "",
              offerSalaryAmount: application.offerSalaryAmount
                ? String(application.offerSalaryAmount)
                : "",
              offerNotes: application.offerNotes ?? "",
              offerDeadline: toDatetimeLocal(application.offerDeadline),
              assessmentDeadline: toDatetimeLocal(application.assessmentDeadline),
              assessmentType: application.assessmentType ?? "",
              assessmentUrl: application.assessmentUrl ?? "",
              assessmentNotes: application.assessmentNotes ?? "",
              coverLetter: application.coverLetter ?? "",
              rejectionReason: application.rejectionReason ?? "",
              resumeVersionId: application.resumeVersionId ?? "",
              appliedAt: toDatetimeLocal(application.appliedAt),
              followUpAt: toDatetimeLocal(application.followUpAt),
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Email drafts</CardTitle>
        </CardHeader>
        <CardContent>
          <OutreachDrafts
            followUp={draftFollowUpEmail(outreach)}
            thankYou={draftThankYouEmail(outreach)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contacts</CardTitle>
        </CardHeader>
        <CardContent>
          <ApplicationContacts
            applicationId={application.id}
            linked={application.contacts.map((contact) => ({
              id: contact.id,
              name: contact.name,
              role: contact.role,
              email: contact.email,
            }))}
            available={contacts
              .filter((contact) => !linkedIds.has(contact.id))
              .map((contact) => ({
                id: contact.id,
                name: contact.name,
                companyName: contact.company?.name ?? null,
              }))}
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
                    location: i.location,
                    meetingUrl: i.meetingUrl,
                    interviewer: i.interviewer,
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
          <AttachDocumentForm applicationId={application.id} documents={libraryDocuments} />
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