"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/authz";
import { syncInterviewReminder } from "@/lib/auto-reminders";
import { parseMeetingUrl } from "@/lib/interview-details";

const interviewSchema = z.object({
  applicationId: z.string().min(1),
  scheduledAt: z.string().min(1),
  type: z.string().optional(),
  location: z.string().optional(),
  meetingUrl: z.string().optional(),
  interviewer: z.string().optional(),
  notes: z.string().optional(),
});

const interviewUpdateSchema = z.object({
  scheduledAt: z.string().min(1),
  type: z.string().optional(),
  location: z.string().optional(),
  meetingUrl: z.string().optional(),
  interviewer: z.string().optional(),
  notes: z.string().optional(),
});

function readInterviewPlace(input: {
  location?: string;
  meetingUrl?: string;
  interviewer?: string;
}) {
  const meetingUrl = input.meetingUrl?.trim() ? parseMeetingUrl(input.meetingUrl) : null;
  if (input.meetingUrl?.trim() && !meetingUrl) {
    return { error: "Meeting link must be a valid http or https URL." };
  }
  return {
    location: input.location?.trim() || null,
    meetingUrl,
    interviewer: input.interviewer?.trim() || null,
  };
}

const debriefSchema = z.object({
  debriefQuestions: z.string().optional(),
  debriefWentWell: z.string().optional(),
  debriefNextStep: z.string().optional(),
  debriefRating: z.string().optional(),
});

async function getOwnedInterview(userId: string, id: string) {
  return prisma.interview.findFirst({
    where: { id, application: { userId } },
  });
}

export async function createInterview(formData: FormData) {
  const user = await requireUser();
  const parsed = interviewSchema.safeParse({
    applicationId: formData.get("applicationId"),
    scheduledAt: formData.get("scheduledAt"),
    type: formData.get("type") || undefined,
    location: formData.get("location") || undefined,
    meetingUrl: formData.get("meetingUrl") || undefined,
    interviewer: formData.get("interviewer") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: "Scheduled time is required." };

  const place = readInterviewPlace(parsed.data);
  if ("error" in place) return { error: place.error };

  const app = await prisma.application.findFirst({
    where: { id: parsed.data.applicationId, userId: user.id },
    include: { company: true },
  });
  if (!app) return { error: "Application not found." };

  const interview = await prisma.interview.create({
    data: {
      applicationId: parsed.data.applicationId,
      scheduledAt: new Date(parsed.data.scheduledAt),
      type: parsed.data.type?.trim() || null,
      location: place.location,
      meetingUrl: place.meetingUrl,
      interviewer: place.interviewer,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  await syncInterviewReminder({
    userId: user.id,
    applicationId: app.id,
    interviewId: interview.id,
    title: app.title,
    companyName: app.company.name,
    scheduledAt: interview.scheduledAt,
  });

  revalidatePath(`/applications/${parsed.data.applicationId}`);
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/reminders");
  revalidatePath("/goals");
  revalidatePath("/interviews");
  return { success: true };
}

export async function updateInterview(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await getOwnedInterview(user.id, id);
  if (!existing) return { error: "Interview not found." };

  const parsed = interviewUpdateSchema.safeParse({
    scheduledAt: formData.get("scheduledAt"),
    type: formData.get("type") || undefined,
    location: formData.get("location") || undefined,
    meetingUrl: formData.get("meetingUrl") || undefined,
    interviewer: formData.get("interviewer") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return { error: "Scheduled time is required." };

  const place = readInterviewPlace(parsed.data);
  if ("error" in place) return { error: place.error };

  const interview = await prisma.interview.update({
    where: { id },
    data: {
      scheduledAt: new Date(parsed.data.scheduledAt),
      type: parsed.data.type?.trim() || null,
      location: place.location,
      meetingUrl: place.meetingUrl,
      interviewer: place.interviewer,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  const application = await prisma.application.findFirst({
    where: { id: existing.applicationId, userId: user.id },
    include: { company: true },
  });
  if (application) {
    await syncInterviewReminder({
      userId: user.id,
      applicationId: application.id,
      interviewId: interview.id,
      title: application.title,
      companyName: application.company.name,
      scheduledAt: interview.scheduledAt,
    });
  }

  revalidatePath(`/applications/${existing.applicationId}`);
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/reminders");
  revalidatePath("/goals");
  revalidatePath("/interviews");
  return { success: true };
}

export async function saveInterviewDebrief(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await getOwnedInterview(user.id, id);
  if (!existing) return { error: "Interview not found." };

  const parsed = debriefSchema.safeParse({
    debriefQuestions: formData.get("debriefQuestions") || undefined,
    debriefWentWell: formData.get("debriefWentWell") || undefined,
    debriefNextStep: formData.get("debriefNextStep") || undefined,
    debriefRating: formData.get("debriefRating") || undefined,
  });
  if (!parsed.success) return { error: "Could not save that debrief." };

  const rating = parsed.data.debriefRating ? Number(parsed.data.debriefRating) : null;
  if (rating != null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    return { error: "Rating must be a whole number from 1 to 5." };
  }

  await prisma.interview.update({
    where: { id },
    data: {
      debriefQuestions: parsed.data.debriefQuestions?.trim() || null,
      debriefWentWell: parsed.data.debriefWentWell?.trim() || null,
      debriefNextStep: parsed.data.debriefNextStep?.trim() || null,
      debriefRating: rating,
    },
  });

  revalidatePath(`/applications/${existing.applicationId}`);
  revalidatePath(`/applications/${existing.applicationId}/prep`);
  revalidatePath("/today");
  revalidatePath("/dashboard");
  revalidatePath("/interviews");
  revalidatePath("/", "layout");
  return { success: true };
}

export async function deleteInterview(id: string) {
  const user = await requireUser();
  const existing = await getOwnedInterview(user.id, id);
  if (!existing) return { error: "Interview not found." };

  await prisma.reminder.deleteMany({
    where: { userId: user.id, sourceKind: "INTERVIEW", sourceId: id },
  });
  await prisma.interview.delete({ where: { id } });
  revalidatePath(`/applications/${existing.applicationId}`);
  revalidatePath("/dashboard");
  revalidatePath("/today");
  revalidatePath("/calendar");
  revalidatePath("/reminders");
  revalidatePath("/goals");
  revalidatePath("/interviews");
  return { success: true };
}
