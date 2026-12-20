"use client";

import { useState } from "react";
import { saveWebJob } from "@/app/actions/jobs";
import { Button } from "@/components/ui/button";

export function SaveJobButton({ slug }: { slug: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSave() {
    setPending(true);
    setError(null);
    const result = await saveWebJob(slug);
    if (result?.error) {
      setError(result.error);
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button type="button" onClick={handleSave} disabled={pending}>
        {pending ? "Saving…" : "Save to applications"}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
