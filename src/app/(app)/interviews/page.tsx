import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { formatUkDateTime, toDatetimeLocal } from "@/lib/format";
import { interviewNeedsDebrief } from "@/lib/interview-debrief";
import { interviewPlaceParts } from "@/lib/interview-details";
import { PageHeading } from "@/components/page-heading";
import { EmptyState } from "@/components/empty-state";
import { InterviewItem } from "@/components/interview-item";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const VIEWS = ["all", "upcoming", "past", "debrief"] as const;
type InterviewView = (typeof VIEWS)[number];

function interviewsHref(q: string, view: InterviewView) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (view !== "all") params.set("view", view);
  const query = params.toString();
  return query ? `/interviews?${query}` : "/interviews";
}

export default async function InterviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; view?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const view = VIEWS.find((value) => value === params.view) ?? "all";
  const now = new Date();

  const interviews = await prisma.interview.findMany({
    where: {
      application: { userId: user.id },
      ...(q && {
        OR: [
          { type: { contains: q, mode: "insensitive" } },
          { location: { contains: q, mode: "insensitive" } },
          { interviewer: { contains: q, mode: "insensitive" } },
          { notes: { contains: q, mode: "insensitive" } },
          { application: { title: { contains: q, mode: "insensitive" } } },
          { application: { company: { name: { contains: q, mode: "insensitive" } } } },
        ],
      }),
    },
    include: { application: { include: { company: true } } },
    orderBy: { scheduledAt: "desc" },
  });

  const visible = interviews.filter((interview) => {
    if (view === "upcoming") return interview.scheduledAt >= now;
    if (view === "past") return interview.scheduledAt < now;
    if (view === "debrief") return interviewNeedsDebrief(interview, now);
    return true;
  });

  return (
    <div className="space-y-8">
      <PageHeading
        title="Interviews"
        description="Upcoming interviews, past conversations, and debriefs still to write."
        actions={
          <a href="/api/interviews/export" className={cn(buttonVariants({ variant: "outline" }))}>
            Export CSV
          </a>
        }
      />

      <form role="search" className="flex flex-wrap items-end gap-3">
        {view !== "all" ? <input type="hidden" name="view" value={view} /> : null}
        <div className="min-w-56 flex-1 space-y-1.5">
          <Label htmlFor="q">Search interviews</Label>
          <Input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Role, company, interviewer, or notes"
          />
        </div>
        <Button type="submit">Search</Button>
        {(q || view !== "all") && (
          <Link href="/interviews" className={buttonVariants({ variant: "ghost" })}>
            Clear
          </Link>
        )}
      </form>

      <div className="flex flex-wrap gap-1.5" aria-label="Filter interviews">
        {(
          [
            ["all", "All"],
            ["upcoming", "Upcoming"],
            ["past", "Past"],
            ["debrief", "Needs debrief"],
          ] as const
        ).map(([value, label]) => (
          <Link
            key={value}
            href={interviewsHref(q, value)}
            aria-current={view === value ? "true" : undefined}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              view === value ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            {label}
          </Link>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title={q || view !== "all" ? "No matching interviews" : "No interviews yet"}
          description={
            q || view !== "all"
              ? "Clear the search or filter to see other interviews."
              : "Schedule an interview from an application to track it here."
          }
          actionHref={q || view !== "all" ? "/interviews" : "/applications"}
          actionLabel={q || view !== "all" ? "Show all interviews" : "Open applications"}
        />
      ) : (
        <ul className="grid gap-4">
          {visible.map((interview) => {
            const needsDebrief = interviewNeedsDebrief(interview, now);
            const upcoming = interview.scheduledAt >= now;
            return (
              <li key={interview.id} className="rounded-xl border bg-card p-4 shadow-xs">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      <Link href={`/applications/${interview.applicationId}`} className="underline">
                        {interview.application.title}
                      </Link>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {interview.application.company.name} · {formatUkDateTime(interview.scheduledAt)}
                      {interview.type ? ` · ${interview.type}` : ""}
                    </p>
                    {interviewPlaceParts(interview).length > 0 ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {interviewPlaceParts(interview).join(" · ")}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="secondary">{upcoming ? "Upcoming" : "Past"}</Badge>
                    {needsDebrief ? <Badge variant="destructive">Needs debrief</Badge> : null}
                  </div>
                </div>
                <ul>
                  <InterviewItem
                    interview={{
                      id: interview.id,
                      scheduledAtLabel: formatUkDateTime(interview.scheduledAt),
                      scheduledAtLocal: toDatetimeLocal(interview.scheduledAt),
                      type: interview.type,
                      location: interview.location,
                      meetingUrl: interview.meetingUrl,
                      interviewer: interview.interviewer,
                      notes: interview.notes,
                      debriefQuestions: interview.debriefQuestions,
                      debriefWentWell: interview.debriefWentWell,
                      debriefNextStep: interview.debriefNextStep,
                      debriefRating: interview.debriefRating,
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
