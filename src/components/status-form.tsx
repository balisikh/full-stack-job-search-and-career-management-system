"use client";

import { useState } from "react";
import type { ApplicationStatus } from "@prisma/client";
import { updateApplicationStatus } from "@/app/actions/applications";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  REJECTION_REASONS,
} from "@/lib/constants";
import { selectClass } from "@/lib/form-styles";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function StatusForm({
  applicationId,
  status,
  rejectionReason,
}: {
  applicationId: string;
  status: ApplicationStatus;
  rejectionReason?: string | null;
}) {
  const [nextStatus, setNextStatus] = useState<ApplicationStatus>(status);

  return (
    <form
      action={async (formData) => {
        const next = formData.get("status");
        if (typeof next !== "string") return;
        const reason = formData.get("rejectionReason");
        await updateApplicationStatus(
          applicationId,
          next as ApplicationStatus,
          typeof reason === "string" ? reason : undefined,
        );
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
          onChange={(event) => setNextStatus(event.target.value as ApplicationStatus)}
        >
          {APPLICATION_STATUSES.map((value) => (
            <option key={value} value={value}>
              {APPLICATION_STATUS_LABELS[value]}
            </option>
          ))}
        </select>
      </div>
      {nextStatus === "REJECTED" && (
        <div className="space-y-1.5">
          <Label htmlFor="rejectionReason">Rejection reason</Label>
          <select
            id="rejectionReason"
            name="rejectionReason"
            defaultValue={rejectionReason ?? ""}
            className={selectClass}
          >
            <option value="">Not recorded</option>
            {REJECTION_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
        </div>
      )}
      <Button type="submit" size="sm">
        Update stage
      </Button>
    </form>
  );
}
