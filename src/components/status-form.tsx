"use client";

import type { ApplicationStatus } from "@prisma/client";
import { updateApplicationStatus } from "@/app/actions/applications";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
} from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function StatusForm({
  applicationId,
  status,
}: {
  applicationId: string;
  status: ApplicationStatus;
}) {
  return (
    <form
      action={async (formData) => {
        const next = formData.get("status");
        if (typeof next !== "string") return;
        await updateApplicationStatus(applicationId, next as ApplicationStatus);
      }}
      className="flex flex-wrap items-end gap-2"
    >
      <div className="space-y-1.5">
        <Label htmlFor="status">Stage</Label>
        <select
          id="status"
          name="status"
          defaultValue={status}
          className={selectClass}
        >
          {APPLICATION_STATUSES.map((value) => (
            <option key={value} value={value}>
              {APPLICATION_STATUS_LABELS[value]}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" size="sm">
        Update stage
      </Button>
    </form>
  );
}
