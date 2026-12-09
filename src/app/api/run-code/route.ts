import { NextRequest, NextResponse } from "next/server";
import {
  DEFAULT_GEMINI_MODEL,
  extractJsonFromText,
  getGeminiClient,
  hasGeminiKey,
} from "@/lib/gemini";
import { CodingLanguage } from "@/types/loomy";

const WANDBOX_COMPILERS: Record<CodingLanguage, string> = {
  javascript: "nodejs-20.17.0",
  python: "cpython-3.12.7",
  java: "openjdk-jdk-22+36",
  cpp: "gcc-head",
};

async function runWithWandbox(language: CodingLanguage, code: string) {
  const compiler = WANDBOX_COMPILERS[language];
  const response = await fetch("https://wandbox.org/api/compile.json", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      compiler,
      code,
      "compiler-option-raw": language === "cpp" ? "-std=c++17" : "",
    }),
  });

  if (!response.ok) {
    throw new Error(`Wandbox returned ${response.status}`);
  }

  const data = await response.json();
  const exitCode = Number(data.status ?? 0);
  const stdout = String(data.program_output || "");
  const stderr = String(
    data.compiler_error || data.program_error || ""
  );

  return { stdout, stderr, exitCode };
}

async function simulateWithGemini(language: CodingLanguage, code: string) {
  const ai = getGeminiClient();
  const interaction = await ai.interactions.create({
    model: DEFAULT_GEMINI_MODEL,
    input: `Act as a ${language} compiler and runtime. Trace this code and return ONLY valid JSON:
{ "stdout": string, "stderr": string, "exitCode": number }
Do not explain—output the exact stdout the program prints.

CODE:
\`\`\`${language}
${code.slice(0, 5000)}
\`\`\``,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: {
        type: "object",
        properties: {
          stdout: { type: "string" },
          stderr: { type: "string" },
          exitCode: { type: "number" },
        },
        required: ["stdout", "stderr", "exitCode"],
      },
    },
  });

  const parsed = extractJsonFromText(interaction.output_text || "") as {
    stdout?: string;
    stderr?: string;
    exitCode?: number;
  };
  return {
    stdout: String(parsed.stdout || ""),
    stderr: String(parsed.stderr || ""),
    exitCode: typeof parsed.exitCode === "number" ? parsed.exitCode : 0,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const language = body.language as CodingLanguage;
    const code = String(body.code || "");

    if (!WANDBOX_COMPILERS[language]) {
      return NextResponse.json({ error: "Unsupported language." }, { status: 400 });
    }
    if (!code.trim()) {
      return NextResponse.json({ error: "Code cannot be empty." }, { status: 400 });
    }

    const start = Date.now();

    try {
      const result = await runWithWandbox(language, code);
      return NextResponse.json({
        ...result,
        executionTimeMs: Date.now() - start,
      });
    } catch (wandboxErr) {
      if (hasGeminiKey()) {
        const sim = await simulateWithGemini(language, code);
        return NextResponse.json({
          ...sim,
          executionTimeMs: Date.now() - start,
        });
      }
      throw wandboxErr;
    }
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
