"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { matchSkills } from "@/lib/tech";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ApplicationOption = { id: string; label: string; description: string };

function scoreTone(score: number) {
  if (score >= 75) return { bar: "bg-emerald-500", text: "Strong match" };
  if (score >= 50) return { bar: "bg-amber-500", text: "Good match, with some gaps" };
  return { bar: "bg-red-500", text: "Significant gaps" };
}

export function SkillsMatch({
  skills,
  applications,
}: {
  skills: string[];
  applications: ApplicationOption[];
}) {
  const [jobText, setJobText] = useState("");
  const result = matchSkills(skills, jobText);
  const tone = scoreTone(result.score);
  const hasText = jobText.trim().length > 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="space-y-4 rounded-xl border bg-card p-4 shadow-xs">
        {applications.length > 0 && (
          <div className="space-y-1.5">
            <Label htmlFor="load-application">Load from a saved application</Label>
            <select
              id="load-application"
              defaultValue=""
              onChange={(e) =>
                setJobText(applications.find((a) => a.id === e.target.value)?.description ?? "")
              }
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs"
            >
              <option value="">Choose an application…</option>
              {applications.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="job-text">Job description</Label>
          <Textarea
            id="job-text"
            rows={14}
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            placeholder="Paste the full job description here…"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Your profile skills:{" "}
          {skills.length > 0 ? skills.join(", ") : "none yet"} ·{" "}
          <Link href="/profile" className="underline">
            Edit skills
          </Link>
        </p>
      </section>

      <section aria-live="polite" className="space-y-5 rounded-xl border bg-card p-4 shadow-xs">
        {skills.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add your skills on your{" "}
            <Link href="/profile" className="underline">
              Profile
            </Link>{" "}
            first so they can be compared.
          </p>
        ) : !hasText ? (
          <p className="text-sm text-muted-foreground">
            Paste a job description or load a saved application to see your match.
          </p>
        ) : result.required.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No recognised technologies found in this description.
          </p>
        ) : (
          <>
            <div>
              <div className="flex items-baseline justify-between">
                <h2 className="text-sm font-medium text-muted-foreground">Match score</h2>
                <span className="text-4xl font-bold tabular-nums">{result.score}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={result.score}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Match score"
                className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted"
              >
                <div className={cn("h-full rounded-full", tone.bar)} style={{ width: `${result.score}%` }} />
              </div>
              <p className="mt-2 text-sm">
                {tone.text}: you have {result.matched.length} of {result.required.length} skills
                this role mentions.
              </p>
            </div>

            <SkillList
              title="Skills you have"
              skills={result.matched}
              icon={<Check className="size-3.5" aria-hidden="true" />}
              className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
            />
            <SkillList
              title="Skills to learn or add"
              skills={result.missing}
              icon={<X className="size-3.5" aria-hidden="true" />}
              className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300"
            />
            {result.missing.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Already know some of these? Add them on your{" "}
                <Link href="/profile" className="underline">
                  Profile
                </Link>
                .
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}

function SkillList({
  title,
  skills,
  icon,
  className,
}: {
  title: string;
  skills: string[];
  icon: React.ReactNode;
  className: string;
}) {
  return (
    <div>
      <h3 className="mb-2 text-sm font-semibold">
        {title} <span className="font-normal text-muted-foreground">({skills.length})</span>
      </h3>
      {skills.length === 0 ? (
        <p className="text-sm text-muted-foreground">None</p>
      ) : (
        <ul className="flex flex-wrap gap-1.5">
          {skills.map((s) => (
            <li
              key={s}
              className={cn("flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium", className)}
            >
              {icon}
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
