import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { companyTags } from "@/lib/company-tags";
import { APPLICATION_STATUS_LABELS, APPLICATION_STATUS_STYLES } from "@/lib/constants";
import { formatUkDate, formatUkDateTime } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { CompanyActions } from "@/components/company-actions";
import { ContactForm } from "@/components/contact-form";
import { NoteForm } from "@/components/note-form";
import { NoteItem } from "@/components/note-item";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();

  const company = await prisma.company.findFirst({
    where: { id, userId: user.id },
    include: {
      applications: { orderBy: { updatedAt: "desc" } },
      contacts: { orderBy: { name: "asc" } },
      noteRecords: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!company) notFound();

  const companies = await prisma.company.findMany({
    where: { userId: user.id },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <div className="space-y-8">
      <PageHeading
        title={company.name}
        description="Applications, contacts, and notes for this company."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/applications/new?company=${encodeURIComponent(company.name)}`}
              className={buttonVariants({ size: "sm" })}
            >
              Apply
            </Link>
            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Careers
                <ExternalLink className="size-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
            <Link href="/companies" className={buttonVariants({ variant: "ghost", size: "sm" })}>
              All companies
            </Link>
          </div>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Company details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {company.notes ? (
            <p className="whitespace-pre-wrap text-sm">{company.notes}</p>
          ) : (
            <p className="text-sm text-muted-foreground">No notes yet.</p>
          )}
          {companyTags(company.notes, company.stack).length > 0 && (
            <ul className="flex flex-wrap gap-1" aria-label="Tech stack">
              {companyTags(company.notes, company.stack).map((tag) => (
                <li
                  key={tag}
                  className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground"
                >
                  {tag}
                </li>
              ))}
            </ul>
          )}
          <CompanyActions
            company={{
              id: company.id,
              name: company.name,
              website: company.website,
              notes: company.notes,
              stack: company.stack,
              applicationCount: company.applications.length,
            }}
            afterDeleteHref="/companies"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {company.applications.length === 0 ? (
            <EmptyState
              title="No applications yet"
              description="Save a role at this company to start tracking it."
              actionHref={`/applications/new?company=${encodeURIComponent(company.name)}`}
              actionLabel="New application"
            />
          ) : (
            <ul className="space-y-3">
              {company.applications.map((application) => (
                <li key={application.id} className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link href={`/applications/${application.id}`} className="font-medium underline">
                      {application.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      {[application.location, application.salaryNotes]
                        .filter(Boolean)
                        .join(" · ") || "Job details not set"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Updated {formatUkDate(application.updatedAt)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${APPLICATION_STATUS_STYLES[application.status].badge}`}
                  >
                    {APPLICATION_STATUS_LABELS[application.status]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contacts</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {company.contacts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No contacts at this company yet.</p>
          ) : (
            <ul className="space-y-3">
              {company.contacts.map((contact) => (
                <li key={contact.id}>
                  <p className="font-medium">
                    <Link href={`/contacts/${contact.id}`} className="underline">
                      {contact.name}
                    </Link>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {[contact.role, contact.email, contact.phone].filter(Boolean).join(" · ") ||
                      "No role or contact details"}
                  </p>
                  {contact.nextFollowUpAt && (
                    <p className="text-xs text-muted-foreground">
                      Next follow-up {formatUkDateTime(contact.nextFollowUpAt)}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <ContactForm companies={companies} defaultCompanyId={company.id} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {company.noteRecords.length === 0 ? (
            <p className="text-sm text-muted-foreground">No dated notes yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {company.noteRecords.map((note) => (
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
          <NoteForm companyId={company.id} />
        </CardContent>
      </Card>
    </div>
  );
}
