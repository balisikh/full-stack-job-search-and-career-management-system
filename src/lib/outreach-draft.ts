export type OutreachDraftInput = {
  applicantName: string;
  title: string;
  company: string;
  contactName?: string | null;
};

function greeting(contactName?: string | null) {
  const first = contactName?.trim().split(/\s+/)[0];
  return first ? `Hi ${first},` : "Hello,";
}

function signOff(applicantName: string) {
  const name = applicantName.trim() || "Applicant";
  return `Kind regards,\n${name}`;
}

export function draftFollowUpEmail(input: OutreachDraftInput) {
  return [
    `Subject: Following up on ${input.title} at ${input.company}`,
    "",
    greeting(input.contactName),
    "",
    `I applied for the ${input.title} role at ${input.company} and wanted to follow up. I remain interested in the role and would welcome the chance to talk.`,
    "",
    signOff(input.applicantName),
  ].join("\n");
}

export function draftThankYouEmail(input: OutreachDraftInput) {
  return [
    `Subject: Thank you for the ${input.title} conversation`,
    "",
    greeting(input.contactName),
    "",
    `Thank you for speaking with me about the ${input.title} role at ${input.company}. I appreciated the conversation and remain interested in the next steps.`,
    "",
    signOff(input.applicantName),
  ].join("\n");
}
