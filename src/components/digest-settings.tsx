"use client";

import { useActionState } from "react";
import { sendDigestNow, updateDigestPreference } from "@/app/actions/digest";
import { Button } from "@/components/ui/button";

type Result = { error?: string; success?: boolean; message?: string } | null;

export function DigestSettings({
  enabled,
  mailReady,
}: {
  enabled: boolean;
  mailReady: boolean;
}) {
  const [prefState, prefAction, prefPending] = useActionState<Result, FormData>(
    async (_prev, formData) => updateDigestPreference(formData),
    null,
  );
  const [sendState, sendAction, sendPending] = useActionState<Result, FormData>(
    async () => sendDigestNow(),
    null,
  );

  return (
    <div className="space-y-4">
      <form action={prefAction} className="space-y-3">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="emailDigestEnabled"
            value="true"
            defaultChecked={enabled}
          />
          Email me a UK-time digest of interviews, follow-ups, offers, and contacts
        </label>
        <Button type="submit" size="sm" variant="outline" disabled={prefPending}>
          {prefPending ? "Saving…" : "Save email preference"}
        </Button>
        {prefState?.success && (
          <p className="text-sm text-muted-foreground">Email preference saved.</p>
        )}
      </form>
      <form action={sendAction}>
        <Button type="submit" size="sm" disabled={sendPending || !mailReady}>
          {sendPending ? "Sending…" : "Send digest now"}
        </Button>
      </form>
      {!mailReady && (
        <p className="text-sm text-muted-foreground">
          Add RESEND_API_KEY and EMAIL_FROM to send the digest. The preview below still works.
        </p>
      )}
      {sendState?.error && (
        <p role="alert" className="text-sm text-destructive">
          {sendState.error}
        </p>
      )}
      {sendState?.message && <p className="text-sm text-muted-foreground">{sendState.message}</p>}
    </div>
  );
}
