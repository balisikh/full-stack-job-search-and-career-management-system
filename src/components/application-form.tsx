"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ResumeOption = { id: string; name: string };

type ApplicationFormProps = {
  action: (formData: FormData) => Promise<{ error?: string; success?: boolean } | void>;
  resumes: ResumeOption[];
  defaults?: {
    title?: string;
    companyName?: string;
    description?: string;
    jobUrl?: string;
    location?: string;
    salaryNotes?: string;
    resumeVersionId?: string;
    followUpAt?: string;
  };
  submitLabel?: string;
};

export function ApplicationForm({
  action,
  resumes,
  defaults,
  submitLabel = "Save application",
}: ApplicationFormProps) {
  const [pasteText, setPasteText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [title, setTitle] = useState(defaults?.title ?? "");
  const [companyName, setCompanyName] = useState(defaults?.companyName ?? "");
  const [location, setLocation] = useState(defaults?.location ?? "");
  const [description, setDescription] = useState(defaults?.description ?? "");
  const [error, setError] = useState<string | null>(null);

  async function handleParse() {
    if (!pasteText.trim()) return;
    setParsing(true);
    setError(null);
    try {
      const res = await fetch("/api/parse-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: pasteText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not parse posting.");
        return;
      }
      setTitle(data.title ?? title);
      setCompanyName(data.company ?? companyName);
      setLocation(data.location ?? location);
      setDescription(data.description ?? description);
    } catch {
      setError("Could not parse posting.");
    } finally {
      setParsing(false);
    }
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    const result = await action(formData);
    if (result && "error" in result && result.error) {
      setError(result.error);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 rounded-lg border bg-muted/20 p-4">
        <Label htmlFor="paste">Paste job posting</Label>
        <Textarea
          id="paste"
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          rows={6}
          placeholder="Paste a job description here, then extract fields into the form below."
        />
        <Button type="button" variant="secondary" onClick={handleParse} disabled={parsing}>
          {parsing ? "Extracting…" : "Extract into form"}
        </Button>
      </div>

      <form action={handleSubmit} className="space-y-4">
        <FormRow label="Title" id="title">
          <Input id="title" name="title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        </FormRow>
        <FormRow label="Company" id="companyName">
          <Input
            id="companyName"
            name="companyName"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
        </FormRow>
        <FormRow label="Location" id="location">
          <Input
            id="location"
            name="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </FormRow>
        <FormRow label="Job URL" id="jobUrl">
          <Input id="jobUrl" name="jobUrl" type="url" defaultValue={defaults?.jobUrl ?? ""} />
        </FormRow>
        <FormRow label="Salary notes" id="salaryNotes">
          <Input id="salaryNotes" name="salaryNotes" defaultValue={defaults?.salaryNotes ?? ""} />
        </FormRow>
        <FormRow label="Follow-up date" id="followUpAt">
          <Input
            id="followUpAt"
            name="followUpAt"
            type="datetime-local"
            defaultValue={defaults?.followUpAt ?? ""}
          />
        </FormRow>
        <div className="space-y-2">
          <Label htmlFor="resumeVersionId">Resume version</Label>
          <select
            id="resumeVersionId"
            name="resumeVersionId"
            defaultValue={defaults?.resumeVersionId ?? ""}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
          >
            <option value="">None</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <FormRow label="Description" id="description">
          <Textarea
            id="description"
            name="description"
            rows={8}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormRow>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit">{submitLabel}</Button>
      </form>
    </div>
  );
}

function FormRow({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}