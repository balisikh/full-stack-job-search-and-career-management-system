import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import {
  APPLICATION_STATUS_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  SPONSORSHIP_LABELS,
  WORKPLACE_LABELS,
} from "@/lib/constants";
import { formatUkDateTime } from "@/lib/format";
import { formatGbp, resolvedSalaryFigures } from "@/lib/salary";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { OfferDecisionButtons } from "@/components/offer-decision-buttons";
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

export default async function OffersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const [offers, profile] = await Promise.all([
    prisma.application.findMany({
      where: {
        userId: user.id,
        OR: [
          { status: { in: ["OFFER", "ACCEPTED"] } },
          { offerSalary: { not: null } },
          { offerDeadline: { not: null } },
        ],
        ...(q && {
          AND: [
            {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { company: { name: { contains: q, mode: "insensitive" } } },
                { offerNotes: { contains: q, mode: "insensitive" } },
                { location: { contains: q, mode: "insensitive" } },
              ],
            },
          ],
        }),
      },
      include: { company: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: { targetSalary: true },
    }),
  ]);
  const targetSalary = profile?.targetSalary ?? null;

  return (
    <div className="space-y-6">
      <PageHeading
        title="Offers"
        description="Compare salary, workplace, notice period, and offer deadlines."
      />

      <form role="search" className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search offers</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Role, company, location, or notes"
          />
        </div>
        <Button type="submit">Search</Button>
        {q && (
          <Link href="/offers" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      {offers.length === 0 ? (
        <EmptyState
          title={q ? "No matching offers" : "No offers to compare yet"}
          description={
            q
              ? "Clear the search to see other offers."
              : "Move a role to Offer, or add offer salary and deadline on the application."
          }
          actionHref={q ? "/offers" : "/applications"}
          actionLabel={q ? "Show all offers" : "Open applications"}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Offer salary</TableHead>
                <TableHead>Versus target</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Workplace</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Notice</TableHead>
                <TableHead>Sponsorship</TableHead>
                <TableHead>Deadline</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead>Decision</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offers.map((offer) => {
                const figures = resolvedSalaryFigures(offer);
                const comparison = figures.offered ?? figures.max ?? figures.min;
                const meets =
                  targetSalary != null && comparison != null ? comparison >= targetSalary : null;
                return (
                <TableRow key={offer.id}>
                  <TableCell>
                    <Link href={`/applications/${offer.id}`} className="font-medium underline">
                      {offer.title}
                    </Link>
                  </TableCell>
                  <TableCell>{offer.company.name}</TableCell>
                  <TableCell>{APPLICATION_STATUS_LABELS[offer.status]}</TableCell>
                  <TableCell>
                    {figures.offered != null
                      ? formatGbp(figures.offered)
                      : (offer.offerSalary ?? offer.salaryNotes ?? "—")}
                  </TableCell>
                  <TableCell>
                    {meets == null ? "—" : meets ? "Meets target" : "Below target"}
                  </TableCell>
                  <TableCell>{offer.location ?? "—"}</TableCell>
                  <TableCell>
                    {offer.workplace ? WORKPLACE_LABELS[offer.workplace] : "—"}
                  </TableCell>
                  <TableCell>
                    {offer.employmentType ? EMPLOYMENT_TYPE_LABELS[offer.employmentType] : "—"}
                  </TableCell>
                  <TableCell>{offer.noticePeriod ?? "—"}</TableCell>
                  <TableCell>
                    {offer.sponsorship ? SPONSORSHIP_LABELS[offer.sponsorship] : "—"}
                  </TableCell>
                  <TableCell>
                    {offer.offerDeadline ? formatUkDateTime(offer.offerDeadline) : "—"}
                  </TableCell>
                  <TableCell className="max-w-56 truncate">{offer.offerNotes ?? "—"}</TableCell>
                  <TableCell>
                    {offer.status === "OFFER" ? (
                      <OfferDecisionButtons applicationId={offer.id} />
                    ) : (
                      "—"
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
