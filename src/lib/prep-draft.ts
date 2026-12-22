import { parseApplicationRoleDetails } from "@/lib/application-role";
import type { PrepPromptKey } from "@/lib/prep";

export function draftPrepFromPosting(input: {
  title: string;
  company: string;
  description: string | null;
}): Record<PrepPromptKey, string> {
  const role = parseApplicationRoleDetails(input.description);
  const summary = role.summary.trim() || `the ${input.title} work at ${input.company}`;
  const skills = role.skills.slice(0, 6).join(", ");
  const duties = role.duties.filter(Boolean).slice(0, 3);
  const responsibilities = role.responsibilities.filter(Boolean).slice(0, 2);

  return {
    why: `The ${input.title} role at ${input.company} is worth pursuing because ${summary.replace(/\.$/, "")}.`,
    "star-problem": duties[0]
      ? `Prepare a two-minute example that matches this duty: ${duties[0]}`
      : `Prepare a hard problem you solved with ${skills || "the skills named in the posting"}.`,
    "star-conflict": responsibilities[0]
      ? `Prepare a disagreement about a decision related to: ${responsibilities[0]}`
      : "Prepare a disagreement about a technical choice, what you proposed, and how it ended.",
    "star-impact": role.experience
      ? `Prepare a result you can defend that fits this experience: ${role.experience}`
      : duties[1]
        ? `Prepare a before-and-after result for: ${duties[1]}`
        : "Prepare a result you can explain with a clear before and after.",
    questions: [
      `What does success look like in the first 90 days as ${input.title}?`,
      skills ? `How does the team use ${skills}?` : "Which parts of the stack matter most in the first months?",
      "What are the next steps after this conversation?",
    ].join("\n"),
  };
}
