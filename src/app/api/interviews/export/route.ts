import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";

export async function GET() {
  const user = await requireUser();
  const interviews = await prisma.interview.findMany({
    where: { application: { userId: user.id } },
    include: { application: { include: { company: true } } },
    orderBy: { scheduledAt: "desc" },
  });

  const csv = toCsv(
    [
      "Role",
      "Company",
      "Scheduled",
      "Type",
      "Interviewer",
      "Location",
      "Meeting URL",
      "Notes",
      "Questions they asked",
      "How it went",
      "Next step",
      "Rating",
    ],
    interviews.map((interview) => [
      interview.application.title,
      interview.application.company.name,
      interview.scheduledAt.toISOString(),
      interview.type,
      interview.interviewer,
      interview.location,
      interview.meetingUrl,
      interview.notes,
      interview.debriefQuestions,
      interview.debriefWentWell,
      interview.debriefNextStep,
      interview.debriefRating ?? "",
    ]),
  );

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="career-compass-interviews.csv"',
    },
  });
}
