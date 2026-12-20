"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Result = { error?: string; success?: boolean } | null;

type ProfileDefaults = {
  headline: string;
  summary: string;
  linkedInUrl: string;
  githubUrl: string;
  websiteUrl: string;
  skills: string;
  targetRoles: string;
};

export function ProfileForm({ defaults }: { defaults: ProfileDefaults }) {
  const [state, formAction, pending] = useActionState<Result, FormData>(
    async (_prev, formData) => updateProfile(formData),
    null,
  );

  return (
    <form action={formAction} className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="headline">Headline</Label>
        <Input id="headline" name="headline" defaultValue={defaults.headline} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="summary">Summary</Label>
        <Textarea id="summary" name="summary" rows={5} defaultValue={defaults.summary} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="linkedInUrl">LinkedIn</Label>
        <Input
          id="linkedInUrl"
          name="linkedInUrl"
          type="url"
          defaultValue={defaults.linkedInUrl}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="githubUrl">GitHub</Label>
        <Input id="githubUrl" name="githubUrl" type="url" defaultValue={defaults.githubUrl} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="websiteUrl">Website</Label>
        <Input
          id="websiteUrl"
          name="websiteUrl"
          type="url"
          defaultValue={defaults.websiteUrl}
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="skills">Skills (comma-separated)</Label>
        <Input id="skills" name="skills" defaultValue={defaults.skills} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="targetRoles">Target roles (comma-separated)</Label>
        <Input id="targetRoles" name="targetRoles" defaultValue={defaults.targetRoles} />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive md:col-span-2">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="text-sm text-muted-foreground md:col-span-2">Profile saved.</p>
      )}
      <Button type="submit" className="w-fit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
