import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime } from "@/lib/format";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function snippet(value: string | null | undefined, query: string) {
  const text = value?.replace(/\s+/g, " ").trim() ?? "";
  if (!text) return "";
  const index = text.toLowerCase().indexOf(query.toLowerCase());
  const start = index < 0 ? 0 : Math.max(0, index - 40);
  const slice = text.slice(start, start + 140);
  return `${start > 0 ? "…" : ""}${slice}${start + 140 < text.length ? "…" : ""}`;
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";

  const [applications, companies, contacts, notes, reminders, interviews] = q
    ? await Promise.all([
        prisma.application.findMany({
          where: {
            userId: user.id,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { location: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { company: { name: { contains: q, mode: "insensitive" } } },
            ],
          },
          include: { company: { select: { name: true } } },
          orderBy: { updatedAt: "desc" },
          take: 8,
        }),
        prisma.company.findMany({
          where: {
            userId: user.id,
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { notes: { contains: q, mode: "insensitive" } },
              { website: { contains: q, mode: "insensitive" } },
            ],
          },
          orderBy: { name: "asc" },
          take: 8,
        }),
        prisma.contact.findMany({
          where: {
            userId: user.id,
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { role: { contains: q, mode: "insensitive" } },
              { notes: { contains: q, mode: "insensitive" } },
              { company: { name: { contains: q, mode: "insensitive" } } },
            ],
          },
          include: { company: { select: { name: true } } },
          orderBy: { name: "asc" },
          take: 8,
        }),
        prisma.note.findMany({
          where: {
            userId: user.id,
            OR: [
              { body: { contains: q, mode: "insensitive" } },
              { application: { title: { contains: q, mode: "insensitive" } } },
              { application: { company: { name: { contains: q, mode: "insensitive" } } } },
              { company: { name: { contains: q, mode: "insensitive" } } },
              { contact: { name: { contains: q, mode: "insensitive" } } },
            ],
          },
          include: {
            application: { select: { id: true, title: true } },
            company: { select: { id: true, name: true } },
            contact: { select: { id: true, name: true } },
          },
          orderBy: { updatedAt: "desc" },
          take: 8,
        }),
        prisma.reminder.findMany({
          where: {
            userId: user.id,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { application: { title: { contains: q, mode: "insensitive" } } },
              { contact: { name: { contains: q, mode: "insensitive" } } },
            ],
          },
          orderBy: { dueAt: "asc" },
          take: 8,
        }),
        prisma.interview.findMany({
          where: {
            application: { userId: user.id },
            OR: [
              { type: { contains: q, mode: "insensitive" } },
              { interviewer: { contains: q, mode: "insensitive" } },
              { location: { contains: q, mode: "insensitive" } },
              { notes: { contains: q, mode: "insensitive" } },
              { application: { title: { contains: q, mode: "insensitive" } } },
              { application: { company: { name: { contains: q, mode: "insensitive" } } } },
            ],
          },
          include: { application: { include: { company: { select: { name: true } } } } },
          orderBy: { scheduledAt: "desc" },
          take: 8,
        }),
      ])
    : [[], [], [], [], [], []];

  const groups = [
    {
      title: "Applications",
      items: applications.map((item) => ({
        href: `/applications/${item.id}`,
        label: `${item.title} · ${item.company.name}`,
        detail: item.location ?? "",
      })),
    },
    {
      title: "Companies",
      items: companies.map((item) => ({
        href: `/companies/${item.id}`,
        label: item.name,
        detail: snippet(item.notes, q),
      })),
    },
    {
      title: "Contacts",
      items: contacts.map((item) => ({
        href: `/contacts/${item.id}`,
        label: item.company ? `${item.name} · ${item.company.name}` : item.name,
        detail: [item.role, item.email].filter(Boolean).join(" · "),
      })),
    },
    {
      title: "Notes",
      items: notes.map((item) => ({
        href: item.application
          ? `/applications/${item.application.id}`
          : item.company
            ? `/companies/${item.company.id}`
            : item.contact
              ? `/contacts/${item.contact.id}`
              : "/notes",
        label: item.application?.title ?? item.company?.name ?? item.contact?.name ?? "Note",
        detail: snippet(item.body, q),
      })),
    },
    {
      title: "Reminders",
      items: reminders.map((item) => ({
        href: "/reminders",
        label: item.title,
        detail: formatUkDateTime(item.dueAt),
      })),
    },
    {
      title: "Interviews",
      items: interviews.map((item) => ({
        href: `/applications/${item.applicationId}`,
        label: `${item.application.title} · ${item.application.company.name}`,
        detail: [formatUkDateTime(item.scheduledAt), item.type, item.interviewer].filter(Boolean).join(" · "),
      })),
    },
  ];
  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <div className="space-y-8">
      <PageHeading title="Search" description="Find applications, companies, contacts, notes, reminders, and interviews." />

      <form action="/search" role="search" className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search everything</Label>
          <Input id="q" name="q" type="search" defaultValue={q} placeholder="Role, company, person, or note" />
        </div>
        <Button type="submit">Search</Button>
        {q && (
          <Link href="/search" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      {!q ? (
        <EmptyState
          title="Search the whole account"
          description="Try a company, role, recruiter, or a phrase from a note."
        />
      ) : total === 0 ? (
        <EmptyState
          title="No matches"
          description="Try a shorter word, or search from the page that owns that record."
          actionHref="/search"
          actionLabel="Clear search"
        />
      ) : (
        <div className="grid gap-6">
          {groups
            .filter((group) => group.items.length > 0)
            .map((group) => (
              <section key={group.title} className="rounded-xl border bg-card p-4 shadow-xs">
                <h2 className="text-base font-semibold">{group.title}</h2>
                <ul className="mt-3 space-y-3">
                  {group.items.map((item) => (
                    <li key={`${group.title}-${item.href}-${item.label}`}>
                      <Link href={item.href} className="font-medium underline">
                        {item.label}
                      </Link>
                      {item.detail ? <p className="text-sm text-muted-foreground">{item.detail}</p> : null}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}
    </div>
  );
}
