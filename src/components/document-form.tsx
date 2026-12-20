"use client";

import { useActionState, useRef } from "react";
import { uploadDocument } from "@/app/actions/documents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DOCUMENT_KIND_LABELS, DOCUMENT_KINDS } from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";

type Result = { error?: string; success?: boolean } | null;

export function DocumentForm({
  applicationId,
  defaultKind = "CV",
}: {
  applicationId?: string;
  defaultKind?: (typeof DOCUMENT_KINDS)[number];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await uploadDocument(formData);
      if (result?.success) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      {applicationId && <input type="hidden" name="applicationId" value={applicationId} />}
      <div className="space-y-2">
        <Label htmlFor={`kind-${applicationId ?? "profile"}`}>File type</Label>
        <select
          id={`kind-${applicationId ?? "profile"}`}
          name="kind"
          defaultValue={defaultKind}
          className={selectClass}
        >
          {DOCUMENT_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {DOCUMENT_KIND_LABELS[kind]}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor={`file-${applicationId ?? "profile"}`}>PDF, Word, text, or image</Label>
        <Input
          id={`file-${applicationId ?? "profile"}`}
          name="file"
          type="file"
          required
          accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg"
        />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" size="sm" disabled={pending}>
        {pending ? "Uploading…" : "Upload file"}
      </Button>
    </form>
  );
}
