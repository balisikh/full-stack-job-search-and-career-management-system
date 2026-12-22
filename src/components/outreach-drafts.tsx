"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function OutreachDrafts({
  followUp,
  thankYou,
}: {
  followUp: string;
  thankYou: string;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <DraftCard title="Follow-up email" body={followUp} />
      <DraftCard title="Thank-you email" body={thankYou} />
    </div>
  );
}

function DraftCard({ title, body }: { title: string; body: string }) {
  const [copied, setCopied] = useState(false);

  async function copyDraft() {
    await navigator.clipboard.writeText(body);
    setCopied(true);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{title}</p>
        <Button type="button" variant="outline" size="sm" onClick={copyDraft}>
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <Textarea readOnly value={body} rows={10} aria-label={title} />
    </div>
  );
}
