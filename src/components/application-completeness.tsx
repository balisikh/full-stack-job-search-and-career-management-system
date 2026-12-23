import { applicationCompleteness } from "@/lib/application-completeness";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type ApplicationCompletenessProps = {
  jobUrl: string | null;
  location: string | null;
  salaryNotes: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  workplace: string | null;
  description: string | null;
  contactsCount: number;
  coverLetter: string | null;
  resumeVersionId: string | null;
  documentsCount: number;
  noticePeriod: string | null;
  sponsorship: string | null;
  rightToWork: boolean | null;
  commute: string | null;
};

export function ApplicationCompleteness(props: ApplicationCompletenessProps) {
  const completeness = applicationCompleteness(props);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Completeness {completeness.done} of {completeness.total}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          {completeness.items.map((item) => (
            <li key={item.id} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={item.done ? "text-emerald-600" : "text-muted-foreground"}
              >
                {item.done ? "✓" : "○"}
              </span>
              <span className={item.done ? "" : "text-muted-foreground"}>{item.label}</span>
              <span className="sr-only">{item.done ? "complete" : "missing"}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
