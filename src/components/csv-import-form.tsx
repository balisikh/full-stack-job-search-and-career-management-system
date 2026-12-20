"use client";

import { useActionState, useRef } from "react";
import { importApplicationsCsv } from "@/app/actions/import-applications";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Result = { error?: string; success?: boolean; message?: string } | null;

export function CsvImportForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => {
      const result = await importApplicationsCsv(formData);
      if (result?.success) formRef.current?.reset();
      return result;
    },
    null,
  );

  return (
    <form ref={formRef} action={formAction} className="flex flex-wrap items-end gap-3">
      <div className="space-y-2">
        <Label htmlFor="csv-file">Import CSV</Label>
        <Input id="csv-file" name="file" type="file" accept=".csv,text/csv" required />
      </div>
      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "Importing…" : "Import"}
      </Button>
      {state?.error && (
        <p role="alert" className="w-full text-sm text-destructive">
          {state.error}
        </p>
      )}
      {state?.message && <p className="w-full text-sm text-muted-foreground">{state.message}</p>}
    </form>
  );
}
