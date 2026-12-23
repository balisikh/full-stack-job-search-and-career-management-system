import { toggleReminderDone } from "@/app/actions/reminders";
import {
  completeApplicationFollowUp,
  completeContactFollowUp,
  snoozeApplicationFollowUp,
  snoozeContactFollowUp,
  snoozeReminder,
} from "@/app/actions/today";
import { Button } from "@/components/ui/button";

const SNOOZE_OPTIONS = [
  { days: 1, label: "Snooze 1 day" },
  { days: 3, label: "Snooze 3 days" },
  { days: 7, label: "Snooze 1 week" },
] as const;

export function MarkReminderDoneButton({ reminderId }: { reminderId: string }) {
  return (
    <form action={toggleReminderDone.bind(null, reminderId, true)}>
      <Button type="submit" variant="outline" size="sm">
        Mark done
      </Button>
    </form>
  );
}

export function SnoozeReminderButtons({
  reminderId,
  showDone = true,
}: {
  reminderId: string;
  showDone?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {showDone ? <MarkReminderDoneButton reminderId={reminderId} /> : null}
      {SNOOZE_OPTIONS.map((option) => (
        <form key={option.days} action={snoozeReminder.bind(null, reminderId, option.days)}>
          <Button type="submit" variant="outline" size="sm">
            {option.label}
          </Button>
        </form>
      ))}
    </div>
  );
}

export function SnoozeFollowUpButtons({
  kind,
  id,
}: {
  kind: "application" | "contact";
  id: string;
}) {
  const action = kind === "application" ? snoozeApplicationFollowUp : snoozeContactFollowUp;
  const completeAction =
    kind === "application" ? completeApplicationFollowUp : completeContactFollowUp;

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <form action={completeAction.bind(null, id)}>
        <Button type="submit" size="sm">
          Mark done
        </Button>
      </form>
      {SNOOZE_OPTIONS.map((option) => (
        <form key={option.days} action={action.bind(null, id, option.days)}>
          <Button type="submit" variant="outline" size="sm">
            {option.label}
          </Button>
        </form>
      ))}
    </div>
  );
}
