"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { DOCUMENT_KINDS } from "@/lib/constants";
import { isAllowedDocument } from "@/lib/documents";
import type { DocumentKind } from "@prisma/client";

function revalidateDocumentPaths(applicationId?: string | null) {
  revalidatePath("/profile");
  revalidatePath("/applications");
  if (applicationId) {
    revalidatePath(`/applications/${applicationId}`);
    revalidatePath(`/applications/${applicationId}/prep`);
  }
}

export async function uploadDocument(formData: FormData) {
  const user = await requireUser();
  const file = formData.get("file");
  const kindValue = String(formData.get("kind") ?? "OTHER");
  const applicationId = String(formData.get("applicationId") ?? "").trim() || null;

  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose a PDF, Word, text, or image file." };
  }
  if (!DOCUMENT_KINDS.includes(kindValue as DocumentKind)) {
    return { error: "Choose CV, cover letter, or other." };
  }
  if (!isAllowedDocument(file.name, file.size)) {
    return { error: "Upload a PDF, Word, text, or image file under 5 MB." };
  }

  if (applicationId) {
    const application = await prisma.application.findFirst({
      where: { id: applicationId, userId: user.id },
    });
    if (!application) return { error: "Application not found." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  await prisma.document.create({
    data: {
      userId: user.id,
      applicationId,
      kind: kindValue as DocumentKind,
      originalName: file.name.slice(0, 255),
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      data: bytes,
    },
  });

  revalidateDocumentPaths(applicationId);
  return { success: true };
}

export async function deleteDocument(id: string) {
  const user = await requireUser();
  const existing = await prisma.document.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return { error: "Document not found." };

  await prisma.document.delete({ where: { id } });
  revalidateDocumentPaths(existing.applicationId);
  return { success: true };
}
