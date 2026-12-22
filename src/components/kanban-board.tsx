"use client";

import { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import type { ApplicationSource, ApplicationStatus, Workplace } from "@prisma/client";
import { updateApplicationStatus } from "@/app/actions/applications";
import { applicationRoleSummary } from "@/lib/application-role";
import { APPLICATION_SOURCE_LABELS } from "@/lib/application-source";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUS_STYLES,
  CLOSED_PIPELINE_STATUSES,
  REJECTION_REASONS,
  WORKPLACE_LABELS,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

export type KanbanApplication = {
  id: string;
  title: string;
  status: ApplicationStatus;
  location: string | null;
  salaryNotes: string | null;
  workplace: Workplace | null;
  description: string | null;
  source?: ApplicationSource | null;
  matchScore?: number | null;
  company: { name: string };
};

export function KanbanBoard({
  applications,
  showClosed = false,
}: {
  applications: KanbanApplication[];
  showClosed?: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [optimistic, moveOptimistic] = useOptimistic(
    applications,
    (state, move: { id: string; status: ApplicationStatus }) =>
      state.map((a) => (a.id === move.id ? { ...a, status: move.status } : a)),
  );
  const [dropTarget, setDropTarget] = useState<ApplicationStatus | null>(null);

  function move(id: string, status: ApplicationStatus) {
    const current = optimistic.find((a) => a.id === id);
    if (!current || current.status === status) return;
    let rejectionReason: string | undefined;
    if (status === "REJECTED") {
      const chosen = window.prompt(
        `Rejection reason: ${REJECTION_REASONS.join(", ")}`,
        "No response",
      );
      if (chosen === null) return;
      rejectionReason = chosen.trim() || undefined;
    }
    startTransition(async () => {
      moveOptimistic({ id, status });
      await updateApplicationStatus(id, status, rejectionReason);
    });
  }

  const columns = showClosed
    ? APPLICATION_STATUSES
    : APPLICATION_STATUSES.filter((status) => !CLOSED_PIPELINE_STATUSES.includes(status));

  return (
    <div
      aria-busy={isPending}
      className="flex gap-4 overflow-x-auto pb-2 xl:grid xl:grid-cols-4 xl:overflow-visible"
    >
      {columns.map((status) => {
        const column = optimistic.filter((a) => a.status === status);
        const styles = APPLICATION_STATUS_STYLES[status];
        return (
          <section
            key={status}
            aria-labelledby={`col-${status}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDropTarget(status);
            }}
            onDragLeave={() => setDropTarget((t) => (t === status ? null : t))}
            onDrop={(e) => {
              e.preventDefault();
              setDropTarget(null);
              move(e.dataTransfer.getData("text/plain"), status);
            }}
            className={cn(
              "flex min-w-64 shrink-0 flex-col rounded-xl border bg-card p-3 shadow-xs transition-colors xl:min-w-0",
              dropTarget === status && "border-primary bg-accent/50",
            )}
          >
            <h3
              id={`col-${status}`}
              className="mb-3 flex items-center justify-between gap-2 text-sm font-semibold"
            >
              <span className="flex items-center gap-2">
                <span aria-hidden="true" className={cn("size-2.5 rounded-full", styles.dot)} />
                {APPLICATION_STATUS_LABELS[status]}
              </span>
              <span
                className={cn("rounded-full px-2 py-0.5 text-xs font-medium", styles.badge)}
              >
                {column.length}
              </span>
            </h3>
            {column.length === 0 ? (
              <p className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">
                Drag an application here
              </p>
            ) : (
              <ul className="max-h-[28rem] space-y-2 overflow-y-auto">
                {column.map((app) => {
                  const roleSummary = applicationRoleSummary(app.description);
                  return (
                  <li
                    key={app.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", app.id);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    className={cn(
                      "cursor-grab rounded-lg border border-l-4 bg-background p-3 shadow-xs transition-shadow hover:shadow-md active:cursor-grabbing",
                      styles.accent,
                    )}
                  >
                    <Link
                      href={`/applications/${app.id}`}
                      className="font-medium leading-snug hover:underline"
                    >
                      {app.title}
                    </Link>
                    <p className="mt-0.5 text-sm text-muted-foreground">{app.company.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {[
                        app.location,
                        app.workplace ? WORKPLACE_LABELS[app.workplace] : null,
                        app.salaryNotes,
                      ]
                        .filter(Boolean)
                        .join(" · ") || "Job details not set"}
                    </p>
                    {roleSummary ? (
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{roleSummary}</p>
                    ) : (
                      <p className="mt-1 text-xs text-muted-foreground">Role details not set</p>
                    )}
                    {app.matchScore != null ? (
                      <p className="mt-1 text-xs text-muted-foreground">{app.matchScore}% match</p>
                    ) : null}
                    {app.source ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {APPLICATION_SOURCE_LABELS[app.source]}
                      </p>
                    ) : null}
                    <label className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                      Move to
                      <select
                        value={app.status}
                        onChange={(e) => move(app.id, e.target.value as ApplicationStatus)}
                        aria-label={`Move ${app.title} to stage`}
                        className="h-8 flex-1 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                      >
                        {APPLICATION_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {APPLICATION_STATUS_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </li>
                  );
                })}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
