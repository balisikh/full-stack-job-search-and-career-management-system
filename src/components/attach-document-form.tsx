"use client";

import { useActionState } from "react";
import { attachProfileDocument } from "@/app/actions/documents";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DOCUMENT_KIND_LABELS } from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";
import type { DocumentKind } from "@prisma/client";

type Result = { error?: string; success?: boolean } | null;

export function AttachDocumentForm({
  applicationId,
  documents,
}: {
  applicationId: string;
  documents: Array<{ id: string; originalName: string; kind: DocumentKind }>;
}) {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => attachProfileDocument(applicationId, formData),
    null,
  );

  if (documents.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Upload a CV or cover letter on Profile to attach it here.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      <div className="space-y-2">
        <Label htmlFor="documentId">Attach a file from Profile</Label>
        <select id="documentId" name="documentId" className={selectClass} required defaultValue="">
          <option value="" disabled>
            Choose a profile file
          </option>
          {documents.map((document) => (
            <option key={document.id} value={document.id}>
              {document.originalName} · {DOCUMENT_KIND_LABELS[document.kind]}
            </option>
          ))}
        </select>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Attaching…" : "Attach file"}
      </Button>
    </form>
  );
}
