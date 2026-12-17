import { NextResponse } from "next/server";
import { PROJECT_TOOLS } from "@/lib/project-tools";

const phpUrl = process.env.PHP_TOOLS_URL ?? "http://127.0.0.1:8080/tools.php";

export async function GET() {
  try {
    const response = await fetch(phpUrl, { cache: "no-store" });
    if (!response.ok) {
      throw new Error("PHP tools API failed");
    }
    const data = await response.json();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ source: "fallback", tools: PROJECT_TOOLS });
  }
}

export async function POST(request: Request) {
  const body = await request.text();
  try {
    const response = await fetch(phpUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: "Start MySQL and the PHP tools API before adding a tool." },
      { status: 503 },
    );
  }
}
