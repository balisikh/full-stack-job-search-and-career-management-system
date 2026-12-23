"use client";

import { useActionState, useRef } from "react";
import { createCatalogJob, updateCatalogJob } from "@/app/actions/catalog-jobs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPES,
  WORKPLACE_LABELS,
  WORKPLACES,
} from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";
import type { EmploymentType, Workplace } from "@prisma/client";

type Result = { error?: string; success?: boolean } | null;

export type CatalogJobFormValues = {
  id: string;
  title: string;
  company: string;
  location: string;
  workplace: Workplace;
  employmentType: EmploymentType;
  salaryNotes: string;
  experience: string;
  skills: string[];
  duties: string[];
  responsibilities: string[];
  summary: string;
  applyUrl: string;
};

export function CatalogJobForm({ job }: { job?: CatalogJobFormValues }) {
  const formRef = useRef<HTMLFormElement>(null);
  const fieldId = job ? `catalog-${job.id}` : "catalog";
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = job
        ? await updateCatalogJob(job.id, formData)
        : await createCatalogJob(formData);
      if (result?.success && !job) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-title`}>Title</Label>
        <Input id={`${fieldId}-title`} name="title" required defaultValue={job?.title} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-company`}>Company</Label>
        <Input id={`${fieldId}-company`} name="company" required defaultValue={job?.company} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-location`}>Location</Label>
        <Input id={`${fieldId}-location`} name="location" required defaultValue={job?.location} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-salary`}>Salary</Label>
        <Input
          id={`${fieldId}-salary`}
          name="salaryNotes"
          placeholder="£50,000 – £60,000"
          required
          defaultValue={job?.salaryNotes}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-workplace`}>Workplace</Label>
        <select
          id={`${fieldId}-workplace`}
          name="workplace"
          className={selectClass}
          defaultValue={job?.workplace ?? "HYBRID"}
        >
          {WORKPLACES.map((place) => (
            <option key={place} value={place}>
              {WORKPLACE_LABELS[place]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-type`}>Employment type</Label>
        <select
          id={`${fieldId}-type`}
          name="employmentType"
          className={selectClass}
          defaultValue={job?.employmentType ?? "PERMANENT"}
        >
          {EMPLOYMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {EMPLOYMENT_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor={`${fieldId}-apply`}>Apply link</Label>
        <Input
          id={`${fieldId}-apply`}
          name="applyUrl"
          type="url"
          placeholder="https://"
          required
          defaultValue={job?.applyUrl}
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor={`${fieldId}-summary`}>Summary</Label>
        <Textarea
          id={`${fieldId}-summary`}
          name="summary"
          rows={2}
          required
          defaultValue={job?.summary}
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor={`${fieldId}-experience`}>Experience</Label>
        <Textarea
          id={`${fieldId}-experience`}
          name="experience"
          rows={2}
          required
          defaultValue={job?.experience}
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor={`${fieldId}-skills`}>Skills</Label>
        <Input
          id={`${fieldId}-skills`}
          name="skills"
          placeholder="HTML, CSS, JavaScript"
          required
          defaultValue={job?.skills.join(", ")}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-duties`}>Duties, one per line</Label>
        <Textarea
          id={`${fieldId}-duties`}
          name="duties"
          rows={4}
          required
          defaultValue={job?.duties.join("\n")}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${fieldId}-responsibilities`}>Responsibilities, one per line</Label>
        <Textarea
          id={`${fieldId}-responsibilities`}
          name="responsibilities"
          rows={4}
          required
          defaultValue={job?.responsibilities.join("\n")}
        />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive md:col-span-2">
          {state.error}
        </p>
      )}
      {state?.success && job ? (
        <p className="text-sm text-muted-foreground md:col-span-2">Catalog job saved.</p>
      ) : null}
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? (job ? "Saving…" : "Adding…") : job ? "Save catalog job" : "Add job to catalog"}
        </Button>
      </div>
    </form>
  );
}
