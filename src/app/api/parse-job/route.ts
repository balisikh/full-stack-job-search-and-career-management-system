import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { fetchJobPostingText } from "@/lib/fetch-job-posting";
import { parseJobPosting } from "@/lib/parse-job-posting";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { text?: string; url?: string };
  if (body.url?.trim()) {
    const fetched = await fetchJobPostingText(body.url);
    if ("error" in fetched) {
      return NextResponse.json({ error: fetched.error }, { status: 400 });
    }
    const parsed = await parseJobPosting(fetched.text);
    return NextResponse.json({
      ...parsed,
      jobUrl: parsed.jobUrl || fetched.url,
    });
  }

  if (!body.text?.trim()) {
    return NextResponse.json({ error: "Text or a job URL is required." }, { status: 400 });
  }

  const parsed = await parseJobPosting(body.text);
  return NextResponse.json(parsed);
}