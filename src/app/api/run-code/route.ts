import { NextRequest, NextResponse } from "next/server";
import { CodingLanguage } from "@/types/loomy";

const PISTON_RUNTIMES: Record<
  CodingLanguage,
  { language: string; version: string; filename: string }
> = {
  javascript: { language: "javascript", version: "18.15.0", filename: "main.js" },
  python: { language: "python", version: "3.10.0", filename: "main.py" },
  java: { language: "java", version: "15.0.2", filename: "Main.java" },
  cpp: { language: "c++", version: "10.2.0", filename: "main.cpp" },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const language = body.language as CodingLanguage;
    const code = String(body.code || "");

    if (!PISTON_RUNTIMES[language]) {
      return NextResponse.json({ error: "Unsupported language." }, { status: 400 });
    }
    if (!code.trim()) {
      return NextResponse.json({ error: "Code cannot be empty." }, { status: 400 });
    }

    const runtime = PISTON_RUNTIMES[language];
    const start = Date.now();

    const response = await fetch("https://emkc.org/api/v2/piston/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: runtime.language,
        version: runtime.version,
        files: [{ name: runtime.filename, content: code }],
      }),
    });

    if (!response.ok) {
      throw new Error(`Code runner returned ${response.status}`);
    }

    const data = await response.json();
    const run = data.run || {};

    return NextResponse.json({
      stdout: run.stdout || "",
      stderr: run.stderr || data.compile?.stderr || "",
      exitCode: typeof run.code === "number" ? run.code : null,
      executionTimeMs: Date.now() - start,
    });
  } catch (error) {
    console.error("run-code error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? `Execution unavailable: ${error.message}`
            : "Failed to run code.",
      },
      { status: 500 }
    );
  }
}
