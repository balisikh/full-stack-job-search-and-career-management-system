"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteCompany, updateCompany } from "@/app/actions/companies";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Company = {
  id: string;
  name: string;
  website: string | null;
  notes: string | null;
  stack: string[];
  applicationCount: number;
};

type Result = { error?: string; success?: boolean } | null;

export function CompanyActions({
  company,
  afterDeleteHref,
}: {
  company: Company;
  afterDeleteHref?: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const [state, formAction, saving] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await updateCompany(company.id, formData);
      if (result?.success) setEditing(false);
      return result;
    },
    null,
  );

  const canDelete = company.applicationCount === 0;

  function handleDelete() {
    if (!confirm(`Delete ${company.name}? Its contacts will be kept but unlinked.`)) return;
    startDelete(async () => {
      const result = await deleteCompany(company.id);
      if (result.error) setDeleteError(result.error);
      else if (afterDeleteHref) router.push(afterDeleteHref);
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-expanded={editing}
          onClick={() => setEditing((e) => !e)}
        >
          {editing ? "Cancel" : "Edit"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive"
          disabled={!canDelete || deleting}
          title={canDelete ? undefined : "Companies with applications can't be deleted"}
          onClick={handleDelete}
        >
          {deleting ? "Deleting…" : "Delete"}
        </Button>
      </div>
      {deleteError && (
        <p role="alert" className="text-sm text-destructive">
          {deleteError}
        </p>
      )}
      {editing && (
        <form action={formAction} className="space-y-3 rounded-lg border bg-muted/40 p-3">
          <div className="space-y-1.5">
            <Label htmlFor={`name-${company.id}`}>Name</Label>
            <Input id={`name-${company.id}`} name="name" required defaultValue={company.name} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`website-${company.id}`}>Website</Label>
            <Input
              id={`website-${company.id}`}
              name="website"
              type="url"
              placeholder="https://"
              defaultValue={company.website ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`stack-${company.id}`}>Tech stack</Label>
            <Input
              id={`stack-${company.id}`}
              name="stack"
              placeholder="e.g. HTML, CSS, JavaScript, PHP, MySQL"
              defaultValue={company.stack.join(", ")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`notes-${company.id}`}>Notes</Label>
            <Textarea
              id={`notes-${company.id}`}
              name="notes"
              rows={3}
              defaultValue={company.notes ?? ""}
            />
          </div>
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <Button type="submit" size="sm" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </form>
      )}
    </div>
  );
}
