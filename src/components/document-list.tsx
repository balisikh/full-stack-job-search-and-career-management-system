"use client";

import { deleteDocument } from "@/app/actions/documents";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";
import { DOCUMENT_KIND_LABELS } from "@/lib/constants";
import type { DocumentKind } from "@prisma/client";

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
    <ul className="space-y-2 text-sm">
      {documents.map((document) => (
        <li key={document.id} className="flex flex-wrap items-center justify-between gap-2">
          <a href={`/api/documents/${document.id}`} className="underline">
            {document.originalName}
          </a>
          <span className="text-muted-foreground">
            {DOCUMENT_KIND_LABELS[document.kind]} · {Math.ceil(document.sizeBytes / 1024)} KB
          </span>
          <ConfirmDeleteButton
            action={async () => {
              await deleteDocument(document.id);
            }}
            confirmMessage={`Delete ${document.originalName}?`}
          />
        </li>
      ))}
    </ul>
  );
}
