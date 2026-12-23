import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { NoteItem } from "@/components/note-item";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const KINDS = ["all", "application", "company", "contact"] as const;
type NoteKind = (typeof KINDS)[number];

function notesHref(q: string, kind: NoteKind) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (kind !== "all") params.set("kind", kind);
  const query = params.toString();
  return query ? `/notes?${query}` : "/notes";
}

function noteSource(note: {
  application: { id: string; title: string; company: { name: string } } | null;
  company: { id: string; name: string } | null;
  contact: { id: string; name: string } | null;
}) {
  if (note.application) {
    return {
      href: `/applications/${note.application.id}`,
      label: `${note.application.title} · ${note.application.company.name}`,
      kind: "Application",
    };
  }
  if (note.company) {
    return { href: `/companies/${note.company.id}`, label: note.company.name, kind: "Company" };
  }
  if (note.contact) {
    return { href: `/contacts/${note.contact.id}`, label: note.contact.name, kind: "Contact" };
  }
  return { href: "/notes", label: "Unlinked note", kind: "Note" };
}

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kind?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const kind = KINDS.find((value) => value === params.kind) ?? "all";

  const notes = await prisma.note.findMany({
    where: {
      userId: user.id,
      ...(kind === "application" ? { applicationId: { not: null } } : {}),
      ...(kind === "company" ? { companyId: { not: null } } : {}),
      ...(kind === "contact" ? { contactId: { not: null } } : {}),
      ...(q && {
        OR: [
          { body: { contains: q, mode: "insensitive" } },
          { application: { title: { contains: q, mode: "insensitive" } } },
          { application: { company: { name: { contains: q, mode: "insensitive" } } } },
          { company: { name: { contains: q, mode: "insensitive" } } },
          { contact: { name: { contains: q, mode: "insensitive" } } },
        ],
      }),
    },
    include: {
      application: { select: { id: true, title: true, company: { select: { name: true } } } },
      company: { select: { id: true, name: true } },
      contact: { select: { id: true, name: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-8">
      <PageHeading
        title="Notes"
        description="Search notes saved on applications, companies, and contacts."
      />

      <form role="search" className="flex flex-wrap items-end gap-3">
        {kind !== "all" ? <input type="hidden" name="kind" value={kind} /> : null}
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search notes</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Note text, role, company, or contact"
          />
        </div>
        <Button type="submit">Search</Button>
        {(q || kind !== "all") && (
          <Link href="/notes" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      <div className="flex flex-wrap gap-1.5" aria-label="Filter notes">
        {(
          [
            ["all", "All"],
            ["application", "Applications"],
            ["company", "Companies"],
            ["contact", "Contacts"],
          ] as const
        ).map(([value, label]) => (
          <Link
            key={value}
            href={notesHref(q, value)}
            aria-current={kind === value ? "true" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              kind === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      {notes.length === 0 ? (
        <EmptyState
          title={q || kind !== "all" ? "No matching notes" : "No notes yet"}
          description={
            q || kind !== "all"
              ? "Clear the search or filter to see other notes."
              : "Add a note on an application, company, or contact to see it here."
          }
          actionHref={q || kind !== "all" ? "/notes" : "/applications"}
          actionLabel={q || kind !== "all" ? "Show all notes" : "Open applications"}
        />
      ) : (
        <ul className="grid gap-4">
          {notes.map((note) => {
            const source = noteSource(note);
            return (
              <li key={note.id} className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {source.kind}:{" "}
                  <Link href={source.href} className="underline">
                    {source.label}
                  </Link>
                </p>
                <ul>
                  <NoteItem
                    note={{
                      id: note.id,
                      body: note.body,
                      createdAtLabel: formatUkDateTime(note.createdAt),
                    }}
                  />
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
