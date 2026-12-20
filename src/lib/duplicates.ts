import { prisma } from "@/lib/db";

export async function findDuplicateApplication(
  userId: string,
  companyName: string,
  title: string,
  excludeId?: string,
) {
  return prisma.application.findFirst({
    where: {
      userId,
      title: { equals: title.trim(), mode: "insensitive" },
      company: { name: { equals: companyName.trim(), mode: "insensitive" } },
      ...(excludeId ? { id: { not: excludeId } } : {}),
    },
    include: { company: true },
  });
}
