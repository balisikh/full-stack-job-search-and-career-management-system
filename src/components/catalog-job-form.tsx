"use client";

import { useActionState, useRef } from "react";
import { createCatalogJob } from "@/app/actions/catalog-jobs";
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

type Result = { error?: string; success?: boolean } | null;

export function CatalogJobForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await createCatalogJob(formData);
      if (result?.success) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor="catalog-title">Title</Label>
        <Input id="catalog-title" name="title" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="catalog-company">Company</Label>
        <Input id="catalog-company" name="company" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="catalog-location">Location</Label>
        <Input id="catalog-location" name="location" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="catalog-salary">Salary</Label>
        <Input id="catalog-salary" name="salaryNotes" placeholder="£50,000 – £60,000" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="catalog-workplace">Workplace</Label>
        <select id="catalog-workplace" name="workplace" className={selectClass} defaultValue="HYBRID">
          {WORKPLACES.map((place) => (
            <option key={place} value={place}>
              {WORKPLACE_LABELS[place]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="catalog-type">Employment type</Label>
        <select
          id="catalog-type"
          name="employmentType"
          className={selectClass}
          defaultValue="PERMANENT"
        >
          {EMPLOYMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {EMPLOYMENT_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="catalog-apply">Apply link</Label>
        <Input id="catalog-apply" name="applyUrl" type="url" placeholder="https://" required />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="catalog-summary">Summary</Label>
        <Textarea id="catalog-summary" name="summary" rows={2} required />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="catalog-experience">Experience</Label>
        <Textarea id="catalog-experience" name="experience" rows={2} required />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="catalog-skills">Skills</Label>
        <Input
          id="catalog-skills"
          name="skills"
          placeholder="HTML, CSS, JavaScript"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="catalog-duties">Duties, one per line</Label>
        <Textarea id="catalog-duties" name="duties" rows={4} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="catalog-responsibilities">Responsibilities, one per line</Label>
        <Textarea id="catalog-responsibilities" name="responsibilities" rows={4} required />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive md:col-span-2">
          {state.error}
        </p>
      )}
      <div className="md:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add job to catalog"}
        </Button>
      </div>
    </form>
  );
}
