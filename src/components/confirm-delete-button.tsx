"use client";

import { Button } from "@/components/ui/button";

export function ConfirmDeleteButton({
  action,
  label = "Delete",
  confirmMessage,
}: {
  action: () => Promise<unknown>;
  label?: string;
  confirmMessage: string;
}) {
  return (
    <form
      action={async () => {
        if (!confirm(confirmMessage)) return;
        await action();
      }}
    >
      <Button type="submit" variant="destructive" size="sm">
        {label}
      </Button>
    </form>
  );
}
