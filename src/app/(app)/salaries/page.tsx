import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatGbp, formatSalaryRange, resolvedSalaryFigures } from "@/lib/salary";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default async function SalariesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const [applications, profile] = await Promise.all([
    prisma.application.findMany({
      where: { userId: user.id },
      include: { company: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: { targetSalary: true },
    }),
  ]);

  const allRows = applications
    .map((application) => ({
      application,
      figures: resolvedSalaryFigures(application),
    }))
    .filter(
      ({ application, figures }) =>
        application.salaryNotes ||
        figures.min != null ||
        figures.max != null ||
        figures.expected != null ||
        figures.offered != null,
    );

  const needle = q.toLowerCase();
  const rows = needle
    ? allRows.filter(({ application }) =>
        [application.title, application.company.name, application.location, application.salaryNotes]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(needle)),
      )
    : allRows;

  const offered = allRows.map(({ figures }) => figures.offered).filter((value): value is number => value != null);
  const averageOffered =
    offered.length > 0 ? Math.round(offered.reduce((sum, value) => sum + value, 0) / offered.length) : null;
  const target = profile?.targetSalary ?? null;
  const meetingTarget =
    target != null
      ? allRows.filter(({ figures }) => {
          const comparison = figures.offered ?? figures.max ?? figures.expected ?? figures.min;
          return comparison != null && comparison >= target;
        }).length
      : null;

  return (
    <div className="space-y-6">
      <PageHeading
        title="Salaries"
        description="Compare posting ranges, expected pay, and offers against your target salary."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <section className="rounded-xl border bg-card p-4 shadow-xs">
          <p className="text-sm text-muted-foreground">Target salary</p>
          <p className="text-2xl font-semibold">{target ? formatGbp(target) : "Not set"}</p>
          {!target && (
            <Link href="/profile" className="text-sm underline">
              Set it on Profile
            </Link>
          )}
        </section>
        <section className="rounded-xl border bg-card p-4 shadow-xs">
          <p className="text-sm text-muted-foreground">Average offer</p>
          <p className="text-2xl font-semibold">{formatGbp(averageOffered)}</p>
        </section>
        <section className="rounded-xl border bg-card p-4 shadow-xs">
          <p className="text-sm text-muted-foreground">Meet target</p>
          <p className="text-2xl font-semibold">
            {meetingTarget == null ? "—" : `${meetingTarget} / ${allRows.length}`}
          </p>
        </section>
      </div>

      <form role="search" className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search salaries</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Role, company, location, or salary notes"
          />
        </div>
        <Button type="submit">Search</Button>
        {q && (
          <Link href="/salaries" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      {allRows.length === 0 ? (
        <EmptyState
          title="No salary figures yet"
          description="Add a posting range, expected salary, or offer amount on an application."
          actionHref="/applications"
          actionLabel="Open applications"
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No matching salaries"
          description="Clear the search to see other salary figures."
          actionHref="/salaries"
          actionLabel="Show all salaries"
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Posting range</TableHead>
                <TableHead>Expected</TableHead>
                <TableHead>Offered</TableHead>
                <TableHead>Versus target</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(({ application, figures }) => {
                const comparison = figures.offered ?? figures.max ?? figures.expected ?? figures.min;
                const meets = target != null && comparison != null ? comparison >= target : null;
                return (
                  <TableRow key={application.id}>
                    <TableCell>
                      <Link href={`/applications/${application.id}`} className="font-medium underline">
                        {application.title}
                      </Link>
                    </TableCell>
                    <TableCell>{application.company.name}</TableCell>
                    <TableCell>
                      {figures.min != null || figures.max != null
                        ? formatSalaryRange(figures.min, figures.max)
                        : (application.salaryNotes ?? "—")}
                    </TableCell>
                    <TableCell>{formatGbp(figures.expected)}</TableCell>
                    <TableCell>
                      {figures.offered != null
                        ? formatGbp(figures.offered)
                        : (application.offerSalary ?? "—")}
                    </TableCell>
                    <TableCell>
                      {meets == null ? (
                        "—"
                      ) : (
                        <Badge variant={meets ? "secondary" : "outline"}>
                          {meets ? "Meets target" : "Below target"}
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
