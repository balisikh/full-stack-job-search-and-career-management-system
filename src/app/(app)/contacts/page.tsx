import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { PageHeading } from "@/components/page-heading";
import { ContactForm } from "@/components/contact-form";
import { ContactActions } from "@/components/contact-actions";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatUkDateTime, toDatetimeLocal } from "@/lib/format";

export default async function ContactsPage() {
  const user = await requireUser();
  const [contacts, companies] = await Promise.all([
    prisma.contact.findMany({
      where: { userId: user.id },
      include: { company: true },
      orderBy: { name: "asc" },
    }),
    prisma.company.findMany({
      where: { userId: user.id },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeading title="Contacts" description="Recruiters, hiring managers, and referrals." />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add contact</CardTitle>
        </CardHeader>
        <CardContent>
          <ContactForm companies={companies} />
        </CardContent>
      </Card>

      {contacts.length === 0 ? (
        <EmptyState
          title="No contacts yet"
          description="Add a recruiter or hiring manager so follow-ups stay attached to a person."
        />
      ) : (
        <ul className="grid gap-4">
          {contacts.map((contact) => (
            <li key={contact.id} className="rounded-xl border bg-card p-4 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{contact.name}</p>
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
