"use client";

import { deleteCatalogJob } from "@/app/actions/catalog-jobs";
import { ConfirmDeleteButton } from "@/components/confirm-delete-button";

export function DeleteCatalogJobButton({ jobId }: { jobId: string }) {
  return (
    <ConfirmDeleteButton
      action={async () => {
        await deleteCatalogJob(jobId);
      }}
      confirmMessage="Remove this job from your catalog?"
    />
  );
}
