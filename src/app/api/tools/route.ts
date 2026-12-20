import { NextResponse } from "next/server";
import { PROJECT_TOOLS } from "@/lib/project-tools";

export async function GET() {
  return NextResponse.json({ source: "app", tools: PROJECT_TOOLS });
}
