import Link from "next/link";
import { requireUser } from "@/lib/authz";
import { formatUkDateTime } from "@/lib/format";
import { formatLondonDay } from "@/lib/london";
import { buildWeeklyReview } from "@/lib/weekly-review";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function WeeklyReviewPage() {
  const user = await requireUser();
  const review = await buildWeeklyReview(user.id);

  return (
    <div className="space-y-6">
      <PageHeading
        title="Weekly review"
        description="Applications sent, interviews held, offers waiting, and quiet roles."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Last week · {formatLondonDay(review.lastWeek.startKey)} to{" "}
              {formatLondonDay(review.lastWeek.endKey)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              {`${review.lastWeek.applied.length} application${review.lastWeek.applied.length === 1 ? "" : "s"} submitted`}
            </p>
            {review.lastWeek.applied.map((app) => (
              <p key={app.id}>
                <Link href={`/applications/${app.id}`} className="underline">
                  {app.title}
                </Link>{" "}
                · {app.company.name}
              </p>
            ))}
            <p>
              {`${review.lastWeek.interviews.length} interview${review.lastWeek.interviews.length === 1 ? "" : "s"}`}
            </p>
            {review.lastWeek.interviews.map((interview) => (
              <p key={interview.id}>
                <Link href={`/applications/${interview.applicationId}/prep`} className="underline">
                  {interview.application.title}
                </Link>{" "}
                · {interview.application.company.name} · {formatUkDateTime(interview.scheduledAt)}
              </p>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              This week · {formatLondonDay(review.thisWeek.startKey)} to{" "}
              {formatLondonDay(review.thisWeek.endKey)}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              {`${review.thisWeek.applied.length} application${review.thisWeek.applied.length === 1 ? "" : "s"} submitted`}
            </p>
            {review.thisWeek.applied.map((app) => (
              <p key={app.id}>
                <Link href={`/applications/${app.id}`} className="underline">
                  {app.title}
                </Link>{" "}
                · {app.company.name}
              </p>
            ))}
            <p>
              {`${review.thisWeek.interviews.length} interview${review.thisWeek.interviews.length === 1 ? "" : "s"}`}
            </p>
            {review.thisWeek.interviews.map((interview) => (
              <p key={interview.id}>
                <Link href={`/applications/${interview.applicationId}/prep`} className="underline">
                  {interview.application.title}
                </Link>{" "}
                · {interview.application.company.name} · {formatUkDateTime(interview.scheduledAt)}
              </p>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Offers waiting</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {review.offersWaiting.length === 0 && (
              <p className="text-muted-foreground">No offers waiting.</p>
            )}
            {review.offersWaiting.map((app) => (
              <p key={app.id}>
                <Link href={`/applications/${app.id}`} className="underline">
                  {app.title}
                </Link>{" "}
                · {app.company.name}
                {app.offerDeadline ? ` · ${formatUkDateTime(app.offerDeadline)}` : ""}
              </p>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quiet roles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {review.quiet.length === 0 && (
              <p className="text-muted-foreground">No quiet applied, screening, or interviewing roles.</p>
            )}
            {review.quiet.map((app) => (
              <p key={app.id}>
                <Link href={`/applications/${app.id}`} className="underline">
                  {app.title}
                </Link>{" "}
                · {app.company.name}
              </p>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
