import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { PageHeading } from "@/components/page-heading";
import { SkillsMatch } from "@/components/skills-match";

export default async function MatchPage() {
  const user = await requireUser();
  const [profile, applications] = await Promise.all([
    prisma.profile.findUnique({ where: { userId: user.id }, select: { skills: true } }),
    prisma.application.findMany({
      where: { userId: user.id, description: { not: null } },
      select: { id: true, title: true, description: true, company: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return (
    <div>
      <PageHeading
        title="Skills match"
        description="Paste a job description to see how your skills line up."
      />
      <SkillsMatch
        skills={profile?.skills ?? []}
        applications={applications.map((a) => ({
          id: a.id,
          label: `${a.title} · ${a.company.name}`,
          description: a.description ?? "",
        }))}
      />
    </div>
  );
}
