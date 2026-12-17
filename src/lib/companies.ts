import { prisma } from "@/lib/db";

export async function findOrCreateCompany(userId: string, name: string) {
  const trimmed = name.trim();
  const existing = await prisma.company.findFirst({
    where: {
      userId,
      name: { equals: trimmed, mode: "insensitive" },
    },
  });
  if (existing) return existing;

  return prisma.company.create({
    data: { userId, name: trimmed },
  });
}