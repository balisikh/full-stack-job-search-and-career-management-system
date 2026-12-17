import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { APPLICATION_STATUS_LABELS } from "@/lib/constants";
import {
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
} from "@/app/actions/applications";
import { createNote } from "@/app/actions/notes";
import { createInterview } from "@/app/actions/interviews";
import { PageHeading } from "@/components/page-heading";
import { ApplicationForm } from "@/components/application-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { APPLICATION_STATUSES } from "@/lib/constants";

function toDatetimeLocal(date?: Date | null) {
  if (!date) return "";
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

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
    },
  });

  if (!application) notFound();

  const resumes = await prisma.resumeVersion.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, name: true },
  });

  const boundUpdate = updateApplication.bind(null, id);

  return (
    <div className="space-y-8">
      <PageHeading
        title={application.title}
        description={application.company.name}
        actions={
          <form action={deleteApplication.bind(null, id)}>
            <Button type="submit" variant="destructive" size="sm">
              Delete
            </Button>
          </form>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <Badge>{APPLICATION_STATUS_LABELS[application.status]}</Badge>
        {APPLICATION_STATUSES.map((status) =>
          status === application.status ? null : (
            <form key={status} action={updateApplicationStatus.bind(null, id, status)}>
              <Button type="submit" variant="outline" size="sm">
                Mark {APPLICATION_STATUS_LABELS[status]}
              </Button>
            </form>
          ),
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ApplicationForm
            action={boundUpdate}
            resumes={resumes}
            submitLabel="Update application"
            defaults={{
              title: application.title,
              companyName: application.company.name,
              description: application.description ?? "",
              jobUrl: application.jobUrl ?? "",
              location: application.location ?? "",
              salaryNotes: application.salaryNotes ?? "",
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
                <li key={i.id} className="rounded-md border p-3">
                  <p className="font-medium">{i.scheduledAt.toLocaleString()}</p>
                  {i.type && <p className="text-muted-foreground">{i.type}</p>}
                  {i.notes && <p className="mt-1 whitespace-pre-wrap">{i.notes}</p>}
                </li>
              ))}
              {application.interviews.length === 0 && (
                <p className="text-muted-foreground">No interviews yet.</p>
              )}
            </ul>
            <form action={createInterview} className="space-y-3 border-t pt-4">
              <input type="hidden" name="applicationId" value={application.id} />
              <div className="space-y-2">
                <Label htmlFor="scheduledAt">Scheduled at</Label>
                <Input id="scheduledAt" name="scheduledAt" type="datetime-local" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Input id="type" name="type" placeholder="Phone, technical, onsite…" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" rows={3} />
              </div>
              <Button type="submit" size="sm">
                Add interview
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notes & history</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm">
              {application.noteRecords.map((n) => (
                <li key={n.id} className="rounded-md border p-3 whitespace-pre-wrap">
                  {n.body}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {n.createdAt.toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
            <form action={createNote} className="space-y-3 border-t pt-4">
              <input type="hidden" name="applicationId" value={application.id} />
              <div className="space-y-2">
                <Label htmlFor="body">Add note</Label>
                <Textarea id="body" name="body" rows={3} required />
              </div>
              <Button type="submit" size="sm">
                Save note
              </Button>
            </form>
            <div className="border-t pt-4">
              <p className="mb-2 text-sm font-medium">Status history</p>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {application.statusChanges.map((s) => (
                  <li key={s.id}>
                    {s.changedAt.toLocaleString()} —{" "}
                    {s.fromStatus ? APPLICATION_STATUS_LABELS[s.fromStatus] : "New"} →{" "}
                    {APPLICATION_STATUS_LABELS[s.toStatus]}
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>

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