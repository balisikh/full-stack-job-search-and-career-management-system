import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime, toDatetimeLocal } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { ContactActions } from "@/components/contact-actions";
import { NoteForm } from "@/components/note-form";
import { NoteItem } from "@/components/note-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const [contact, companies] = await Promise.all([
    prisma.contact.findFirst({
      where: { id, userId: user.id },
      include: {
        company: true,
        applications: { include: { company: true }, orderBy: { updatedAt: "desc" } },
        noteRecords: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.company.findMany({
      where: { userId: user.id },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);
  if (!contact) notFound();

  return (
    <div className="space-y-8">
      <PageHeading
        title={contact.name}
        description={
          [contact.role, contact.company?.name].filter(Boolean).join(" · ") ||
          "Recruiter, hiring manager, or referral."
        }
        actions={
          <Link href="/contacts" className={buttonVariants({ variant: "ghost", size: "sm" })}>
            All contacts
          </Link>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            {contact.company ? (
              <Link href={`/companies/${contact.company.id}`} className="underline">
                {contact.company.name}
              </Link>
            ) : (
              "No company"
            )}
          </p>
          <p className="text-muted-foreground">
            {[contact.email, contact.phone].filter(Boolean).join(" · ") || "No email or phone"}
          </p>
          <p className="text-muted-foreground">
            Last contacted:{" "}
            {contact.lastContactedAt ? formatUkDateTime(contact.lastContactedAt) : "Not set"}
            {" · "}
            Next follow-up:{" "}
            {contact.nextFollowUpAt ? formatUkDateTime(contact.nextFollowUpAt) : "Not set"}
          </p>
          {contact.notes ? <p className="whitespace-pre-wrap">{contact.notes}</p> : null}
          <ContactActions
            contact={{
              id: contact.id,
              name: contact.name,
              email: contact.email,
              phone: contact.phone,
              role: contact.role,
              notes: contact.notes,
              companyId: contact.companyId,
              lastContactedAt: toDatetimeLocal(contact.lastContactedAt),
              nextFollowUpAt: toDatetimeLocal(contact.nextFollowUpAt),
            }}
            companies={companies}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Linked applications</CardTitle>
        </CardHeader>
        <CardContent>
          {contact.applications.length === 0 ? (
            <p className="text-sm text-muted-foreground">No applications are linked yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {contact.applications.map((application) => (
                <li key={application.id}>
                  <Link href={`/applications/${application.id}`} className="font-medium underline">
                    {application.title}
                  </Link>
                  <span className="text-muted-foreground"> · {application.company.name}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {contact.noteRecords.length === 0 ? (
            <p className="text-sm text-muted-foreground">No dated notes yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {contact.noteRecords.map((note) => (
                <NoteItem
                  key={note.id}
                  note={{
                    id: note.id,
                    body: note.body,
                    createdAtLabel: formatUkDateTime(note.createdAt),
                  }}
                />
              ))}
            </ul>
          )}
          <NoteForm contactId={contact.id} />
        </CardContent>
      </Card>
    </div>
  );
}
