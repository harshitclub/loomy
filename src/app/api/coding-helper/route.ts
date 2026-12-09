import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  DEFAULT_GEMINI_MODEL,
  extractJsonFromText,
  getGeminiClient,
  hasGeminiKey,
} from "@/lib/gemini";
import { CodingFeedback, CodingTutorMode } from "@/types/loomy";

const CodingFeedbackSchema = z.object({
  headline: z.string(),
  guidance: z.string(),
  keyPoints: z.array(z.string()),
  timeComplexity: z.string().optional(),
  spaceComplexity: z.string().optional(),
});

const CODING_JSON_SCHEMA = {
  type: "object",
  properties: {
    headline: { type: "string" },
    guidance: { type: "string" },
    keyPoints: { type: "array", items: { type: "string" } },
    timeComplexity: { type: "string" },
    spaceComplexity: { type: "string" },
  },
  required: ["headline", "guidance", "keyPoints"],
};

function buildDemoFallbackFeedback(
  mode: CodingTutorMode,
  problemTitle: string,
  code: string
): CodingFeedback {
  const hasNestedLoop = /for\s*\([\s\S]*for\s*\(/.test(code);

  if (mode === "hint") {
    return {
      mode,
      headline: `Conceptual Hint for ${problemTitle}`,
      guidance:
        "Think about what information you can store as you scan the input once, so you don't have to re-check earlier elements repeatedly.",
      keyPoints: [
        "Ask yourself: for each element, what exact value am I looking for?",
        "A Hash Map / Set gives O(1) average lookup time.",
        "Trace your algorithm on a 3-element example before coding.",
      ],
    };
  }

  if (mode === "debug") {
    return {
      mode,
      headline: "Edge Case & Bug Check",
      guidance:
        "Your structure looks solid, so focus on boundary conditions like empty inputs, duplicate values, or negative numbers.",
      keyPoints: [
        "Verify what happens when the input has only 2 elements or duplicate numbers.",
        "Check loop bounds so you never read past array length.",
        "Ensure you return early once a valid answer is found.",
      ],
    };
  }

  if (mode === "explain") {
    return {
      mode,
      headline: `Step-by-Step Walkthrough of ${problemTitle}`,
      guidance:
        "Your code processes the input sequentially and tracks intermediate state so it can return the result as soon as the condition is met.",
      keyPoints: [
        "Initialization sets up your tracking structure before the loop.",
        "Each iteration checks the target condition against previously seen values.",
        "Return statements exit early with the final result.",
      ],
    };
  }

  return {
    mode,
    headline: hasNestedLoop
      ? "Nested Loop Detected — Can Optimize to O(n)"
      : "Clean Linear Approach",
    guidance: hasNestedLoop
      ? "Your current nested loop checks all pairs in quadratic time. Using a hash map lets you solve it in a single linear pass."
      : "Your solution avoids redundant passes and keeps control flow easy to follow in an interview.",
    keyPoints: [
      "Explain your brute-force baseline first, then show the hash map optimization.",
      "Keep variable names descriptive (e.g., `complement`, `seenIndex`).",
    ],
    timeComplexity: hasNestedLoop ? "O(n²)" : "O(n)",
    spaceComplexity: hasNestedLoop ? "O(1)" : "O(n)",
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const mode = body.mode as CodingTutorMode;
    const problemTitle = String(body.problemTitle || "Coding Problem");
    const problemDescription = String(body.problemDescription || "");
    const language = String(body.language || "javascript");
    const code = String(body.code || "");

    if (!["hint", "debug", "review", "explain"].includes(mode)) {
      return NextResponse.json({ error: "Invalid tutor mode." }, { status: 400 });
    }

    if (!hasGeminiKey()) {
      return NextResponse.json({
        feedback: buildDemoFallbackFeedback(mode, problemTitle, code),
        mode: "demo-fallback",
      });
    }

    const ai = getGeminiClient();
    const modeInstruction =
      mode === "hint"
        ? "Give a helpful Socratic hint for the next step WITHOUT revealing the full solution code."
        : mode === "debug"
        ? "Identify any logic bugs, syntax issues, or failing edge cases in the student's code."
        : mode === "explain"
        ? "Explain clearly how the student's current code works step-by-step as if coaching them to articulate it in an interview."
        : "Review the code's Time Complexity, Space Complexity, and interview readability.";

    const prompt = `You are a patient coding interview mentor.
Problem: ${problemTitle}
Description: ${problemDescription}
Language: ${language}
Task: ${modeInstruction}

Student Code:
\`\`\`${language}
${code.slice(0, 6000)}
\`\`\`

Return ONLY valid JSON with:
- headline: short 5-10 word summary
- guidance: 2-3 clear sentences
- keyPoints: 2-4 concise bullet points
- timeComplexity: optional string (e.g. "O(n)")
- spaceComplexity: optional string (e.g. "O(n)")`;

    const interaction = await ai.interactions.create({
      model: DEFAULT_GEMINI_MODEL,
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: CODING_JSON_SCHEMA,
      },
    });

    const parsed = CodingFeedbackSchema.parse(
      extractJsonFromText(interaction.output_text || "")
    );

    const feedback: CodingFeedback = {
      mode,
      ...parsed,
    };

    return NextResponse.json({ feedback, mode: "live-ai" });
  } catch (error) {
    console.error("coding-helper error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to get AI tutor feedback.",
      },
      { status: 500 }
    );
  }
}
