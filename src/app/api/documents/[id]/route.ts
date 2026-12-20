import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { downloadFilename } from "@/lib/documents";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await requireUser();
  const { id } = await params;
  const document = await prisma.document.findFirst({
    where: { id, userId: user.id },
  });

  if (!document) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(Buffer.from(document.data), {
    headers: {
      "Content-Type": document.mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${downloadFilename(document.originalName)}"`,
      "Content-Length": String(document.sizeBytes),
    },
  });
}
