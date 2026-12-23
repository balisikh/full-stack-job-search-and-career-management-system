"use client";

import { useRef, useState } from "react";
import type { EmploymentType, Sponsorship, Workplace } from "@prisma/client";
import {
  APPLICATION_SOURCE_LABELS,
  APPLICATION_SOURCES,
  type ApplicationSource,
} from "@/lib/application-source";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPES,
  SPONSORSHIP_LABELS,
  SPONSORSHIP_OPTIONS,
  WORKPLACE_LABELS,
  WORKPLACES,
} from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";
import { WEB_JOB_TITLES } from "@/lib/web-jobs";
import {
  formatApplicationRoleDescription,
  parseApplicationRoleDetails,
} from "@/lib/application-role";
import { isFullJobPosting } from "@/lib/job-posting-layout";

type ResumeOption = { id: string; name: string };
type TemplateOption = { id: string; name: string; body: string };

type ApplicationFormProps = {
  action: (formData: FormData) => Promise<{ error?: string; success?: boolean; duplicateId?: string } | void>;
  resumes: ResumeOption[];
  templates?: TemplateOption[];
  defaults?: {
    title?: string;
    companyName?: string;
    description?: string;
    jobUrl?: string;
    source?: ApplicationSource | "";
    location?: string;
    salaryNotes?: string;
    salaryMin?: string;
    salaryMax?: string;
    salaryExpected?: string;
    employmentType?: EmploymentType | "";
    workplace?: Workplace | "";
    noticePeriod?: string;
    sponsorship?: Sponsorship | "";
    rightToWork?: "" | "true" | "false";
    commute?: string;
    offerSalary?: string;
    offerSalaryAmount?: string;
    offerNotes?: string;
    offerDeadline?: string;
    assessmentDeadline?: string;
    assessmentType?: string;
    assessmentUrl?: string;
    assessmentNotes?: string;
    coverLetter?: string;
    rejectionReason?: string;
    resumeVersionId?: string;
    followUpAt?: string;
    appliedAt?: string;
  };
  submitLabel?: string;
};

export function ApplicationForm({
  action,
  resumes,
  templates = [],
  defaults,
  submitLabel = "Save application",
}: ApplicationFormProps) {
  const [pasteText, setPasteText] = useState("");
  const [fetchUrl, setFetchUrl] = useState(defaults?.jobUrl ?? "");
  const fetchUrlRef = useRef<HTMLInputElement>(null);
  const [parsing, setParsing] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [title, setTitle] = useState(defaults?.title ?? "");
  const [companyName, setCompanyName] = useState(defaults?.companyName ?? "");
  const [location, setLocation] = useState(defaults?.location ?? "");
  const [jobUrl, setJobUrl] = useState(defaults?.jobUrl ?? "");
  const [salaryNotes, setSalaryNotes] = useState(defaults?.salaryNotes ?? "");
  const [workplace, setWorkplace] = useState(defaults?.workplace ?? "");
  const initialRole = parseApplicationRoleDetails(defaults?.description ?? "");
  const [posting, setPosting] = useState(
    isFullJobPosting(defaults?.description) ? (defaults?.description ?? "") : "",
  );
  const [summary, setSummary] = useState(initialRole.summary);
  const [experience, setExperience] = useState(initialRole.experience);
  const [skills, setSkills] = useState(initialRole.skills.join("\n"));
  const [duties, setDuties] = useState(initialRole.duties.join("\n"));
  const [responsibilities, setResponsibilities] = useState(initialRole.responsibilities.join("\n"));
  const [coverLetter, setCoverLetter] = useState(defaults?.coverLetter ?? "");
  const [error, setError] = useState<string | null>(null);
  const [duplicateId, setDuplicateId] = useState<string | null>(null);

  function applyParsedPosting(
    data: {
      title?: string;
      company?: string;
      location?: string;
      jobUrl?: string;
      salaryNotes?: string;
      workplace?: string;
      description?: string;
    },
    sourceText: string,
  ) {
    setTitle(data.title ?? title);
    setCompanyName(data.company ?? companyName);
    setLocation(data.location ?? location);
    if (data.jobUrl) setJobUrl(data.jobUrl);
    if (data.salaryNotes) setSalaryNotes(data.salaryNotes);
    if (WORKPLACES.includes(data.workplace as (typeof WORKPLACES)[number])) {
      setWorkplace(data.workplace as (typeof WORKPLACES)[number]);
    }
    const role = parseApplicationRoleDetails(data.description ?? "");
    setPosting(isFullJobPosting(sourceText) ? sourceText.trim() : data.description ?? "");
    setSummary(role.summary);
    setExperience(role.experience);
    setSkills(role.skills.join("\n"));
    setDuties(role.duties.join("\n"));
    setResponsibilities(role.responsibilities.join("\n"));
  }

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
      applyParsedPosting(data, pasteText);
    } catch {
      setError("Could not parse posting.");
    } finally {
      setParsing(false);
    }
  }

  async function handleFetchUrl() {
    const url = (fetchUrlRef.current?.value ?? fetchUrl).trim();
    if (!url) return;
    setFetching(true);
    setError(null);
    try {
      const res = await fetch("/api/parse-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not fetch that job URL.");
        return;
      }
      applyParsedPosting(data, data.description ?? "");
      if (data.description) setPasteText(data.description);
    } catch {
      setError("Could not fetch that job URL.");
    } finally {
      setFetching(false);
    }
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    formData.set(
      "description",
      posting.trim() ||
        formatApplicationRoleDescription({
          summary,
          experience,
          skills: skills.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
          duties: duties.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
          responsibilities: responsibilities
            .split(/\r?\n/)
            .map((item) => item.trim())
            .filter(Boolean),
        }),
    );
    const result = await action(formData);
    if (result && "error" in result && result.error) {
      setError(result.error);
      setDuplicateId(result.duplicateId ?? null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 rounded-lg border bg-muted/20 p-4">
        <Label htmlFor="job-fetch-url">Fetch from job URL</Label>
        <Input
          ref={fetchUrlRef}
          id="job-fetch-url"
          type="url"
          value={fetchUrl}
          onChange={(e) => setFetchUrl(e.target.value)}
          placeholder="https://"
        />
        <Button type="button" variant="secondary" onClick={handleFetchUrl} disabled={fetching}>
          {fetching ? "Fetching…" : "Fetch posting"}
        </Button>
      </div>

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
          <Input
            id="title"
            name="title"
            required
            list="web-job-titles"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <datalist id="web-job-titles">
            {WEB_JOB_TITLES.map((jobTitle) => (
              <option key={jobTitle} value={jobTitle} />
            ))}
          </datalist>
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
          <Input
            id="jobUrl"
            name="jobUrl"
            type="url"
            value={jobUrl}
            onChange={(e) => setJobUrl(e.target.value)}
          />
        </FormRow>
        <div className="space-y-2">
          <Label htmlFor="source">Where you found it</Label>
          <select
            id="source"
            name="source"
            defaultValue={defaults?.source ?? ""}
            className={selectClass}
          >
            <option value="">Not set</option>
            {APPLICATION_SOURCES.map((source) => (
              <option key={source} value={source}>
                {APPLICATION_SOURCE_LABELS[source]}
              </option>
            ))}
          </select>
        </div>
        <FormRow label="Salary notes" id="salaryNotes">
          <Input
            id="salaryNotes"
            name="salaryNotes"
            value={salaryNotes}
            onChange={(e) => setSalaryNotes(e.target.value)}
          />
        </FormRow>
        <div className="grid gap-4 md:grid-cols-3">
          <FormRow label="Salary minimum" id="salaryMin">
            <Input
              id="salaryMin"
              name="salaryMin"
              type="number"
              min={0}
              placeholder="70000"
              defaultValue={defaults?.salaryMin ?? ""}
            />
          </FormRow>
          <FormRow label="Salary maximum" id="salaryMax">
            <Input
              id="salaryMax"
              name="salaryMax"
              type="number"
              min={0}
              placeholder="85000"
              defaultValue={defaults?.salaryMax ?? ""}
            />
          </FormRow>
          <FormRow label="Expected salary" id="salaryExpected">
            <Input
              id="salaryExpected"
              name="salaryExpected"
              type="number"
              min={0}
              placeholder="80000"
              defaultValue={defaults?.salaryExpected ?? ""}
            />
          </FormRow>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="employmentType">Employment type</Label>
            <select
              id="employmentType"
              name="employmentType"
              defaultValue={defaults?.employmentType ?? ""}
              className={selectClass}
            >
              <option value="">Not set</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {EMPLOYMENT_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="workplace">Workplace</Label>
            <select
              id="workplace"
              name="workplace"
              value={workplace}
              onChange={(e) => setWorkplace(e.target.value as Workplace | "")}
              className={selectClass}
            >
              <option value="">Not set</option>
              {WORKPLACES.map((place) => (
                <option key={place} value={place}>
                  {WORKPLACE_LABELS[place]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <FormRow label="Notice period" id="noticePeriod">
          <Input
            id="noticePeriod"
            name="noticePeriod"
            placeholder="e.g. 1 month"
            defaultValue={defaults?.noticePeriod ?? ""}
          />
        </FormRow>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="sponsorship">Sponsorship</Label>
            <select
              id="sponsorship"
              name="sponsorship"
              defaultValue={defaults?.sponsorship ?? ""}
              className={selectClass}
            >
              <option value="">Not set</option>
              {SPONSORSHIP_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {SPONSORSHIP_LABELS[option]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="rightToWork">Right to work in the UK</Label>
            <select
              id="rightToWork"
              name="rightToWork"
              defaultValue={defaults?.rightToWork ?? ""}
              className={selectClass}
            >
              <option value="">Not set</option>
              <option value="true">Confirmed</option>
              <option value="false">Not confirmed</option>
            </select>
          </div>
        </div>
        <FormRow label="Commute" id="commute">
          <Input
            id="commute"
            name="commute"
            placeholder="e.g. 35 minutes from Manchester"
            defaultValue={defaults?.commute ?? ""}
          />
        </FormRow>
        <FormRow label="Offer salary" id="offerSalary">
          <Input
            id="offerSalary"
            name="offerSalary"
            placeholder="e.g. £85,000"
            defaultValue={defaults?.offerSalary ?? ""}
          />
        </FormRow>
        <FormRow label="Offer salary amount" id="offerSalaryAmount">
          <Input
            id="offerSalaryAmount"
            name="offerSalaryAmount"
            type="number"
            min={0}
            placeholder="85000"
            defaultValue={defaults?.offerSalaryAmount ?? ""}
          />
        </FormRow>
        <FormRow label="Offer deadline" id="offerDeadline">
          <Input
            id="offerDeadline"
            name="offerDeadline"
            type="datetime-local"
            defaultValue={defaults?.offerDeadline ?? ""}
          />
        </FormRow>
        <FormRow label="Assessment deadline" id="assessmentDeadline">
          <Input
            id="assessmentDeadline"
            name="assessmentDeadline"
            type="datetime-local"
            defaultValue={defaults?.assessmentDeadline ?? ""}
          />
        </FormRow>
        <FormRow label="Assessment type" id="assessmentType">
          <Input
            id="assessmentType"
            name="assessmentType"
            placeholder="Online test, take-home, or coding challenge"
            defaultValue={defaults?.assessmentType ?? ""}
          />
        </FormRow>
        <FormRow label="Assessment URL" id="assessmentUrl">
          <Input
            id="assessmentUrl"
            name="assessmentUrl"
            type="url"
            placeholder="https://"
            defaultValue={defaults?.assessmentUrl ?? ""}
          />
        </FormRow>
        <FormRow label="Assessment notes" id="assessmentNotes">
          <Textarea
            id="assessmentNotes"
            name="assessmentNotes"
            rows={3}
            defaultValue={defaults?.assessmentNotes ?? ""}
          />
        </FormRow>
        <FormRow label="Offer notes" id="offerNotes">
          <Textarea
            id="offerNotes"
            name="offerNotes"
            rows={3}
            defaultValue={defaults?.offerNotes ?? ""}
          />
        </FormRow>
        {templates.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor="coverLetterTemplate">Cover-letter template</Label>
            <select
              id="coverLetterTemplate"
              className={selectClass}
              defaultValue=""
              onChange={(event) => {
                const template = templates.find((item) => item.id === event.target.value);
                if (template) setCoverLetter(template.body);
              }}
            >
              <option value="">Insert a saved template</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <FormRow label="Cover letter" id="coverLetter">
          <Textarea
            id="coverLetter"
            name="coverLetter"
            rows={6}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
          />
        </FormRow>
        <FormRow label="Rejection reason" id="rejectionReason">
          <Input
            id="rejectionReason"
            name="rejectionReason"
            defaultValue={defaults?.rejectionReason ?? ""}
            placeholder="e.g. Skills mismatch"
          />
        </FormRow>
        <FormRow label="Applied date" id="appliedAt">
          <Input
            id="appliedAt"
            name="appliedAt"
            type="datetime-local"
            defaultValue={defaults?.appliedAt ?? ""}
          />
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
        <FormRow label="Full job posting" id="posting">
          <Textarea
            id="posting"
            name="posting"
            rows={12}
            value={posting}
            onChange={(e) => setPosting(e.target.value)}
            placeholder="Paste the full posting here to keep About the job in the original layout."
          />
        </FormRow>
        <FormRow label="Job summary" id="summary">
          <Textarea
            id="summary"
            name="summary"
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
          />
        </FormRow>
        <FormRow label="Experience" id="experience">
          <Input
            id="experience"
            name="experience"
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder="e.g. 2+ years building websites with HTML, CSS, and JavaScript"
          />
        </FormRow>
        <FormRow label="Skills (one per line)" id="skills">
          <Textarea
            id="skills"
            name="skills"
            rows={5}
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder={"HTML\nCSS\nJavaScript\nMySQL"}
          />
        </FormRow>
        <FormRow label="Duties (one per line)" id="duties">
          <Textarea
            id="duties"
            name="duties"
            rows={5}
            value={duties}
            onChange={(e) => setDuties(e.target.value)}
          />
        </FormRow>
        <FormRow label="Responsibilities (one per line)" id="responsibilities">
          <Textarea
            id="responsibilities"
            name="responsibilities"
            rows={5}
            value={responsibilities}
            onChange={(e) => setResponsibilities(e.target.value)}
          />
        </FormRow>
        <input type="hidden" name="description" value="" />
        {error && <p className="text-sm text-destructive">{error}</p>}
        {duplicateId && (
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="allowDuplicate" value="true" />
            Save anyway
          </label>
        )}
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