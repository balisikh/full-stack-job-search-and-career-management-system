import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { parseJobPosting } from "@/lib/parse-job-posting";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { text?: string };
  if (!body.text?.trim()) {
    return NextResponse.json({ error: "Text is required." }, { status: 400 });
  }

  const parsed = await parseJobPosting(body.text);
  return NextResponse.json(parsed);
}