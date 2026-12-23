import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_STYLES,
  CLOSED_PIPELINE_STATUSES,
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPES,
  WORKPLACE_LABELS,
  WORKPLACES,
} from "@/lib/constants";
import { salaryOverlapsMinimum } from "@/lib/salary";
import { PageHeading } from "@/components/page-heading";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { KanbanBoard } from "@/components/kanban-board";
import { EmptyState } from "@/components/empty-state";
import { formatUkDate } from "@/lib/format";
import { addDaysToKey, isLondonDateKey, startOfLondonDay } from "@/lib/london";
import { selectClass } from "@/lib/form-styles";
import { CsvImportForm } from "@/components/csv-import-form";
import { applicationRoleSummary, parseApplicationRoleDetails } from "@/lib/application-role";
import { extractTech, matchSkills } from "@/lib/tech";
import {
  APPLICATION_SOURCE_LABELS,
  APPLICATION_SOURCES,
  type ApplicationSource,
} from "@/lib/application-source";

export default async function ApplicationsPage({
  searchParams,
}: PageProps<"/applications">) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const status = APPLICATION_STATUSES.find((s) => s === params.status);
  const companyId = typeof params.company === "string" ? params.company : "";
  const workplace = WORKPLACES.find((place) => place === params.workplace);
  const employmentType = EMPLOYMENT_TYPES.find((type) => type === params.type);
  const minSalary = Number(typeof params.minSalary === "string" ? params.minSalary : "");
  const salaryFloor = Number.isFinite(minSalary) && minSalary > 0 ? minSalary : 0;
  const appliedFrom = typeof params.appliedFrom === "string" && isLondonDateKey(params.appliedFrom)
    ? params.appliedFrom
    : "";
  const appliedTo = typeof params.appliedTo === "string" && isLondonDateKey(params.appliedTo)
    ? params.appliedTo
    : "";
  const skill = typeof params.skill === "string" ? params.skill.trim() : "";
  const source = APPLICATION_SOURCES.find((value) => value === params.source) as
    | ApplicationSource
    | undefined;
  const showClosed = params.archived === "1" || Boolean(status && CLOSED_PIPELINE_STATUSES.includes(status));
  const filtered = Boolean(
    q ||
      status ||
      companyId ||
      workplace ||
      employmentType ||
      salaryFloor ||
      appliedFrom ||
      appliedTo ||
      skill ||
      source ||
      params.archived === "1",
  );

  const [matched, total, companies, profile, skillSource] = await Promise.all([
    prisma.application.findMany({
      where: {
        userId: user.id,
        ...(status && { status }),
        ...(!status && !showClosed ? { status: { notIn: CLOSED_PIPELINE_STATUSES } } : {}),
        ...(companyId && { companyId }),
        ...(workplace && { workplace }),
        ...(employmentType && { employmentType }),
        ...(source && { source }),
        ...((appliedFrom || appliedTo) && {
          appliedAt: {
            ...(appliedFrom ? { gte: startOfLondonDay(appliedFrom) } : {}),
            ...(appliedTo ? { lt: startOfLondonDay(addDaysToKey(appliedTo, 1)) } : {}),
          },
        }),
        ...(q && {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { company: { name: { contains: q, mode: "insensitive" as const } } },
            { location: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }),
      },
      include: { company: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.application.count({ where: { userId: user.id } }),
    prisma.company.findMany({
      where: { userId: user.id, applications: { some: {} } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.profile.findUnique({
      where: { userId: user.id },
      select: { skills: true },
    }),
    prisma.application.findMany({
      where: { userId: user.id },
      select: { description: true },
    }),
  ]);

  const skills = profile?.skills ?? [];
  const skillOptions = [
    ...new Set(
      skillSource.flatMap((app) => [
        ...parseApplicationRoleDetails(app.description).skills,
        ...extractTech(app.description ?? ""),
      ]),
    ),
  ].sort((a, b) => a.localeCompare(b));

  const applications = matched.filter((app) => {
    if (salaryFloor && !salaryOverlapsMinimum(app.salaryNotes, salaryFloor)) return false;
    if (!skill) return true;
    const haystack = `${app.description ?? ""} ${app.title}`.toLowerCase();
    return haystack.includes(skill.toLowerCase());
  });

  return (
    <div>
      <PageHeading
        title="Applications"
        description="Track every role from saved posting to offer."
        actions={
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/applications/export"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Export CSV
            </a>
            <Link
              href="/compare"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Compare
            </Link>
            <Link
              href="/applications/new"
              className={cn(buttonVariants({ variant: "default" }))}
            >
              New application
            </Link>
          </div>
        }
      />

      <div className="mb-4 rounded-xl border bg-card p-4 shadow-xs">
        <CsvImportForm />
      </div>

      <form role="search" className="mb-3 flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Role, company, location, or skill"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Stage</Label>
          <select
            id="status"
            name="status"
            defaultValue={status ?? ""}
            className={`${selectClass} w-auto`}
          >
            <option value="">All stages</option>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>
                {APPLICATION_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="company">Company</Label>
          <select
            id="company"
            name="company"
            defaultValue={companyId}
            className={`${selectClass} w-auto`}
          >
            <option value="">All companies</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="workplace">Workplace</Label>
          <select
            id="workplace"
            name="workplace"
            defaultValue={workplace ?? ""}
            className={`${selectClass} w-auto`}
          >
            <option value="">All workplaces</option>
            {WORKPLACES.map((place) => (
              <option key={place} value={place}>
                {WORKPLACE_LABELS[place]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="type">Type</Label>
          <select
            id="type"
            name="type"
            defaultValue={employmentType ?? ""}
            className={`${selectClass} w-auto`}
          >
            <option value="">All types</option>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {EMPLOYMENT_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="minSalary">Minimum salary</Label>
          <Input
            id="minSalary"
            name="minSalary"
            type="number"
            min={0}
            step={1000}
            defaultValue={salaryFloor || ""}
            placeholder="e.g. 60000"
            className="w-36"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="source">Source</Label>
          <select
            id="source"
            name="source"
            defaultValue={source ?? ""}
            className={`${selectClass} w-auto`}
          >
            <option value="">All sources</option>
            {APPLICATION_SOURCES.map((value) => (
              <option key={value} value={value}>
                {APPLICATION_SOURCE_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="skill">Skill</Label>
          <select id="skill" name="skill" defaultValue={skill} className={`${selectClass} w-auto`}>
            <option value="">All skills</option>
            {skillOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="appliedFrom">Applied from</Label>
          <Input
            id="appliedFrom"
            name="appliedFrom"
            type="date"
            defaultValue={appliedFrom}
            className="w-40"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="appliedTo">Applied to</Label>
          <Input
            id="appliedTo"
            name="appliedTo"
            type="date"
            defaultValue={appliedTo}
            className="w-40"
          />
        </div>
        {params.archived === "1" && <input type="hidden" name="archived" value="1" />}
        <Button type="submit">Filter</Button>
        {filtered && (
          <Link href="/applications" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>
      <p className="mb-4 text-sm">
        {showClosed ? (
          <Link href="/applications" className="underline">
            Hide rejected and withdrawn
          </Link>
        ) : (
          <Link href="/applications?archived=1" className="underline">
            Show rejected and withdrawn
          </Link>
        )}
      </p>
      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {filtered
          ? `Showing ${applications.length} of ${total} applications`
          : `${applications.length} open application${applications.length === 1 ? "" : "s"}`}
      </p>

      {applications.length === 0 ? (
        <EmptyState
          title={filtered ? "No matching applications" : "No applications yet"}
          description={
            filtered
              ? "Clear the filters or add a new role to keep the pipeline moving."
              : "Save a posting or start an application to fill the board."
          }
          actionHref={filtered ? "/applications" : "/applications/new"}
          actionLabel={filtered ? "Clear filters" : "New application"}
        />
      ) : (
        <Tabs defaultValue="kanban">
          <TabsList>
            <TabsTrigger value="kanban">Board</TabsTrigger>
            <TabsTrigger value="list">List</TabsTrigger>
          </TabsList>
          <TabsContent value="kanban" className="mt-4">
            <KanbanBoard
              applications={applications.map((app) => ({
                ...app,
                matchScore: skills.length ? matchSkills(skills, app.description ?? "").score : null,
              }))}
              showClosed={showClosed}
            />
          </TabsContent>
          <TabsContent value="list" className="mt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Job</TableHead>
                  <TableHead>About the role</TableHead>
                  <TableHead>Match</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Applied</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {applications.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell>
                      <Link href={`/applications/${app.id}`} className="font-medium underline">
                        {app.title}
                      </Link>
                    </TableCell>
                    <TableCell>{app.company.name}</TableCell>
                    <TableCell>
                      {[
                        app.location,
                        app.workplace ? WORKPLACE_LABELS[app.workplace] : null,
                        app.salaryNotes,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "—"}
                    </TableCell>
                    <TableCell className="max-w-xs text-muted-foreground">
                      {applicationRoleSummary(app.description) || "—"}
                    </TableCell>
                    <TableCell>
                      {skills.length ? `${matchSkills(skills, app.description ?? "").score}%` : "—"}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${APPLICATION_STATUS_STYLES[app.status].badge}`}
                      >
                        {APPLICATION_STATUS_LABELS[app.status]}
                      </span>
                    </TableCell>
                    <TableCell>
                      {app.source ? APPLICATION_SOURCE_LABELS[app.source] : "—"}
                    </TableCell>
                    <TableCell>{app.appliedAt ? formatUkDate(app.appliedAt) : "—"}</TableCell>
                    <TableCell>{formatUkDate(app.updatedAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}