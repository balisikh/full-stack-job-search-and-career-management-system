"use client";

import { useActionState, useState } from "react";
import { deleteDocument, updateDocument } from "@/app/actions/documents";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DOCUMENT_KIND_LABELS, DOCUMENT_KINDS } from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";
import type { DocumentKind } from "@prisma/client";

type Result = { error?: string; success?: boolean } | null;

export function DocumentList({
  documents,
}: {
  documents: Array<{
    id: string;
    originalName: string;
    kind: DocumentKind;
    sizeBytes: number;
  }>;
}) {
  if (documents.length === 0) {
    return <p className="text-sm text-muted-foreground">No files uploaded yet.</p>;
  }

  return (
    <ul className="space-y-3 text-sm">
      {documents.map((document) => (
        <DocumentRow key={document.id} document={document} />
      ))}
    </ul>
  );
}

function DocumentRow({
  document,
}: {
  document: {
    id: string;
    originalName: string;
    kind: DocumentKind;
    sizeBytes: number;
  };
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, saving] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await updateDocument(document.id, formData);
      if (result?.success) setEditing(false);
      return result;
    },
    null,
  );

  return (
    <li className="rounded-md border p-3">
      {editing ? (
        <form action={formAction} className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor={`document-name-${document.id}`}>File name</Label>
            <Input
              id={`document-name-${document.id}`}
              name="originalName"
              required
              defaultValue={document.originalName}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`document-kind-${document.id}`}>File type</Label>
            <select
              id={`document-kind-${document.id}`}
              name="kind"
              className={selectClass}
              defaultValue={document.kind}
            >
              {DOCUMENT_KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {DOCUMENT_KIND_LABELS[kind]}
                </option>
              ))}
            </select>
          </div>
          {state?.error ? (
            <p role="alert" className="text-sm text-destructive md:col-span-2">
              {state.error}
            </p>
          ) : null}
          <div className="flex gap-2 md:col-span-2">
            <Button type="submit" size="sm" disabled={saving}>
              {saving ? "Saving…" : "Save file"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a href={`/api/documents/${document.id}`} className="underline">
            {document.originalName}
          </a>
          <span className="text-muted-foreground">
            {DOCUMENT_KIND_LABELS[document.kind]} · {Math.ceil(document.sizeBytes / 1024)} KB
          </span>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
              Edit
            </Button>
            <ConfirmDeleteButton
              action={async () => {
                await deleteDocument(document.id);
              }}
              confirmMessage={`Delete ${document.originalName}?`}
            />
          </div>
        </div>
      )}
    </li>
  );
}
