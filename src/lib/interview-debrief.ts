export type InterviewDebriefFields = {
  scheduledAt: Date;
  debriefQuestions: string | null;
  debriefWentWell: string | null;
  debriefNextStep: string | null;
  debriefRating: number | null;
};

export function interviewNeedsDebrief(interview: InterviewDebriefFields, now: Date) {
  if (interview.scheduledAt >= now) return false;
  const hasNotes = [interview.debriefQuestions, interview.debriefWentWell, interview.debriefNextStep].some(
    (value) => Boolean(value?.trim()),
  );
  return !hasNotes && interview.debriefRating == null;
}
