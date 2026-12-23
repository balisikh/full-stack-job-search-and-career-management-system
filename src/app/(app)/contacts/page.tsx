import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { PageHeading } from "@/components/page-heading";
import { ContactForm } from "@/components/contact-form";
import { ContactActions } from "@/components/contact-actions";
import { CsvImportForm } from "@/components/csv-import-form";
import { importContactsCsv } from "@/app/actions/import-contacts";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatUkDateTime, toDatetimeLocal } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CONTACT_FOLLOW_VIEWS,
  contactFollowUpBucket,
  contactFollowUpWhere,
  type ContactFollowView,
} from "@/lib/follow-up-view";
import { Badge } from "@/components/ui/badge";

function contactsHref(q: string, follow: ContactFollowView) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (follow !== "all") params.set("follow", follow);
  const query = params.toString();
  return query ? `/contacts?${query}` : "/contacts";
}

export default async function ContactsPage({
  searchParams,
}: PageProps<"/contacts">) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const follow = CONTACT_FOLLOW_VIEWS.find((value) => value === params.follow) ?? "all";
  const now = new Date();

  const [contacts, companies] = await Promise.all([
    prisma.contact.findMany({
      where: {
        userId: user.id,
        ...contactFollowUpWhere(follow, now),
        ...(q && {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { role: { contains: q, mode: "insensitive" as const } },
            { notes: { contains: q, mode: "insensitive" as const } },
            { company: { name: { contains: q, mode: "insensitive" as const } } },
          ],
        }),
      },
      include: {
        company: true,
        applications: { select: { id: true, title: true }, orderBy: { updatedAt: "desc" } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.company.findMany({
      where: { userId: user.id },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeading
        title="Contacts"
        description="Recruiters, hiring managers, and referrals."
        actions={
          <a
            href="/api/contacts/export"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Export CSV
          </a>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add contact</CardTitle>
        </CardHeader>
        <CardContent>
          <ContactForm companies={companies} />
        </CardContent>
      </Card>

      <div className="rounded-xl border bg-card p-4 shadow-xs">
        <CsvImportForm
          action={importContactsCsv}
          inputId="contacts-csv-file"
          label="Import contacts CSV"
        />
      </div>

      <form role="search" className="flex flex-wrap items-end gap-3">
        {follow !== "all" ? <input type="hidden" name="follow" value={follow} /> : null}
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search contacts</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name, role, company, email or notes"
          />
        </div>
        <Button type="submit">Search</Button>
        {(q || follow !== "all") && (
          <Link href="/contacts" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      <div className="flex flex-wrap gap-1.5" aria-label="Filter contact follow-ups">
        {(
          [
            ["all", "All"],
            ["due", "Due today"],
            ["overdue", "Overdue"],
            ["none", "No date set"],
          ] as const
        ).map(([value, label]) => (
          <Link
            key={value}
            href={contactsHref(q, value)}
            aria-current={follow === value ? "true" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              follow === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      {contacts.length === 0 ? (
        <EmptyState
          title={q || follow !== "all" ? "No matching contacts" : "No contacts yet"}
          description={
            q || follow !== "all"
              ? "Clear the search or filter to see other contacts."
              : "Add a recruiter or hiring manager so follow-ups stay attached to a person."
          }
          actionHref={q || follow !== "all" ? "/contacts" : undefined}
          actionLabel={q || follow !== "all" ? "Show all contacts" : undefined}
        />
      ) : (
        <ul className="grid gap-4">
          {contacts.map((contact) => (
            <li key={contact.id} className="rounded-xl border bg-card p-4 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">
                    <Link href={`/contacts/${contact.id}`} className="underline">
                      {contact.name}
                    </Link>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {[contact.role, contact.company?.name].filter(Boolean).join(" · ") ||
                      "No role or company yet"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[contact.email, contact.phone].filter(Boolean).join(" · ") || "No email or phone"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Last contacted:{" "}
                    {contact.lastContactedAt ? formatUkDateTime(contact.lastContactedAt) : "Not set"}
                    {" · "}
                    Next follow-up:{" "}
                    {contact.nextFollowUpAt ? formatUkDateTime(contact.nextFollowUpAt) : "Not set"}
                  </p>
                  {(() => {
                    const bucket = contactFollowUpBucket(contact.nextFollowUpAt, now);
                    if (bucket === "later") return null;
                    return (
                      <p className="mt-1">
                        <Badge variant={bucket === "overdue" ? "destructive" : "secondary"}>
                          {bucket === "overdue" ? "Overdue" : bucket === "due" ? "Due today" : "No date set"}
                        </Badge>
                      </p>
                    );
                  })()}
                  {contact.applications.length > 0 && (
                    <p className="mt-1 text-sm">
                      Roles:{" "}
                      {contact.applications.map((application, index) => (
                        <span key={application.id}>
                          {index > 0 ? ", " : ""}
                          <Link href={`/applications/${application.id}`} className="underline">
                            {application.title}
                          </Link>
                        </span>
                      ))}
                    </p>
                  )}
                  {contact.notes && (
                    <p className="mt-2 whitespace-pre-wrap text-sm">{contact.notes}</p>
                  )}
                </div>
              </div>
              <div className="mt-3 border-t pt-3">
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
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
