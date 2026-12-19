import Link from "next/link";
import { ExternalLink, Plus, Search } from "lucide-react";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { extractTech } from "@/lib/tech";
import { cn } from "@/lib/utils";
import { createCompany } from "@/app/actions/companies";
import { CompanyActions } from "@/components/company-actions";
import { PageHeading } from "@/components/page-heading";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

function companyTags(notes: string | null): string[] {
  if (!notes) return [];
  const tags = extractTech(notes);
  return /\bUK\b/.test(notes) ? ["UK", ...tags] : tags;
}

function companyCategory(notes: string | null): string | null {
  if (!notes?.includes("Stack:")) return null;
  return notes.split(/\s*·\s*Stack:/)[0].trim() || null;
}

function filterHref(q: string, tag: string) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (tag) params.set("tag", tag);
  const query = params.toString();
  return query ? `/companies?${query}` : "/companies";
}

export default async function CompaniesPage({ searchParams }: PageProps<"/companies">) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const tag = typeof params.tag === "string" ? params.tag : "";

  const companies = (
    await prisma.company.findMany({
      where: { userId: user.id },
      include: { _count: { select: { applications: true, contacts: true } } },
      orderBy: { name: "asc" },
    })
  ).map((c) => ({ ...c, tags: companyTags(c.notes), category: companyCategory(c.notes) }));

  const tagCounts = new Map<string, number>();
  for (const c of companies) {
    for (const t of c.tags) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
  }
  const popularTags = [...tagCounts.entries()]
    .filter(([t, n]) => n >= 2 || t === tag)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const needle = q.toLowerCase();
  const visible = companies.filter(
    (c) =>
      (!needle ||
        c.name.toLowerCase().includes(needle) ||
        c.notes?.toLowerCase().includes(needle)) &&
      (!tag || c.tags.includes(tag)),
  );

  return (
    <div className="space-y-6">
      <PageHeading
        title="Companies"
        description="Organisations you're tracking, with the tech they use."
      />

      <details className="group rounded-xl border bg-card shadow-xs">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          <Plus className="size-4 transition-transform group-open:rotate-45" aria-hidden="true" />
          Add company
        </summary>
        <form action={createCompany} className="grid gap-4 border-t p-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input id="website" name="website" type="url" placeholder="https://" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              name="notes"
              rows={3}
              placeholder="e.g. UK fintech · Stack: PHP, MySQL, JavaScript"
            />
          </div>
          <Button type="submit" className="w-fit md:col-span-2">
            Save company
          </Button>
        </form>
      </details>

      <div className="space-y-3">
        <form role="search" className="flex flex-wrap items-end gap-2">
          {tag && <input type="hidden" name="tag" value={tag} />}
          <div className="min-w-56 flex-1 space-y-1.5">
            <Label htmlFor="q">Search companies</Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="q"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="Name, sector or technology"
                className="pl-8"
              />
            </div>
          </div>
          <Button type="submit">Search</Button>
          {(q || tag) && (
            <Link href="/companies" className={buttonVariants({ variant: "ghost" })}>
              Clear
            </Link>
          )}
        </form>

        <div className="flex flex-wrap gap-1.5" aria-label="Filter by technology">
          <Link
            href={filterHref(q, "")}
            aria-current={!tag ? "true" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              !tag ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            All
          </Link>
          {popularTags.map(([t, n]) => (
            <Link
              key={t}
              href={filterHref(q, t === tag ? "" : t)}
              aria-current={t === tag ? "true" : undefined}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                t === tag ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
              )}
            >
              {t} <span className="opacity-70">{n}</span>
            </Link>
          ))}
        </div>

        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing {visible.length} of {companies.length} companies
        </p>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          No companies match. Try another search or filter.
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((c) => (
            <li key={c.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs">
              <div>
                <h2 className="font-semibold leading-snug">{c.name}</h2>
                {c.category ? (
                  <p className="text-sm text-muted-foreground">{c.category}</p>
                ) : (
                  c.notes && (
                    <p className="line-clamp-3 text-sm text-muted-foreground">{c.notes}</p>
                  )
                )}
              </div>

              {c.tags.length > 0 && (
                <ul className="flex flex-wrap gap-1" aria-label="Tech stack">
                  {c.tags.map((t) => (
                    <li
                      key={t}
                      className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              )}

              <p className="text-xs text-muted-foreground">
                {c._count.applications} application{c._count.applications === 1 ? "" : "s"} ·{" "}
                {c._count.contacts} contact{c._count.contacts === 1 ? "" : "s"}
              </p>

              <div className="mt-auto flex flex-wrap items-center gap-2 border-t pt-3">
                <Link
                  href={`/applications/new?company=${encodeURIComponent(c.name)}`}
                  className={buttonVariants({ size: "sm" })}
                >
                  Apply
                </Link>
                {c.website && (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Careers
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )}
              </div>

              <CompanyActions
                company={{
                  id: c.id,
                  name: c.name,
                  website: c.website,
                  notes: c.notes,
                  applicationCount: c._count.applications,
                }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
