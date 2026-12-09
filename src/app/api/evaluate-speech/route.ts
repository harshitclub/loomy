import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  DEFAULT_GEMINI_MODEL,
  extractJsonFromText,
  getGeminiClient,
  hasGeminiKey,
} from "@/lib/gemini";
import { SpeechEvaluation } from "@/types/loomy";

const SpeechEvaluationSchema = z.object({
  transcript: z.string(),
  overallScore: z.number().min(0).max(100),
  scores: z.object({
    grammar: z.number().min(0).max(100),
    fluency: z.number().min(0).max(100),
    clarity: z.number().min(0).max(100),
    structure: z.number().min(0).max(100),
  }),
  toneLabel: z.string().optional(),
  starCheck: z
    .object({
      situation: z.boolean(),
      task: z.boolean(),
      action: z.boolean(),
      result: z.boolean(),
    })
    .optional(),
  fillerWords: z.array(
    z.object({
      word: z.string(),
      count: z.number(),
    })
  ),
  grammarFixes: z.array(
    z.object({
      spoken: z.string(),
      corrected: z.string(),
      explanation: z.string(),
    })
  ),
  strengths: z.array(z.string()),
  improvements: z.array(z.string()),
  suggestedBetterAnswer: z.string(),
  followUpQuestion: z.string().optional(),
});

const SPEECH_JSON_SCHEMA = {
  type: "object",
  properties: {
    transcript: { type: "string" },
    overallScore: { type: "number" },
    scores: {
      type: "object",
      properties: {
        grammar: { type: "number" },
        fluency: { type: "number" },
        clarity: { type: "number" },
        structure: { type: "number" },
      },
      required: ["grammar", "fluency", "clarity", "structure"],
    },
    toneLabel: { type: "string" },
    starCheck: {
      type: "object",
      properties: {
        situation: { type: "boolean" },
        task: { type: "boolean" },
        action: { type: "boolean" },
        result: { type: "boolean" },
      },
      required: ["situation", "task", "action", "result"],
    },
    fillerWords: {
      type: "array",
      items: {
        type: "object",
        properties: {
          word: { type: "string" },
          count: { type: "number" },
        },
        required: ["word", "count"],
      },
    },
    grammarFixes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          spoken: { type: "string" },
          corrected: { type: "string" },
          explanation: { type: "string" },
        },
        required: ["spoken", "corrected", "explanation"],
      },
    },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    suggestedBetterAnswer: { type: "string" },
    followUpQuestion: { type: "string" },
  },
  required: [
    "transcript",
    "overallScore",
    "scores",
    "toneLabel",
    "starCheck",
    "fillerWords",
    "grammarFixes",
    "strengths",
    "improvements",
    "suggestedBetterAnswer",
    "followUpQuestion",
  ],
};

function computeWpm(transcript: string, durationSec: number): number {
  const words = transcript.trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return 0;
  const effectiveSec = durationSec > 2 ? durationSec : Math.max(12, Math.round(words / 2.2));
  return Math.round((words / effectiveSec) * 60);
}

function buildDemoFallbackEvaluation(
  question: string,
  transcript: string,
  durationSec: number
): SpeechEvaluation {
  const cleanTranscript =
    transcript.trim() ||
    "Um, so I am currently a junior studying Computer Science, and, like, last summer I interned at CampusTech Labs where I worked on the React frontend.";

  const fillerCandidates = ["um", "uh", "like", "basically", "so", "yeah"];
  const lower = cleanTranscript.toLowerCase();
  const fillerWords = fillerCandidates
    .map((word) => {
      const matches = lower.match(new RegExp(`\\b${word}\\b`, "g"));
      return { word, count: matches ? matches.length : 0 };
    })
    .filter((f) => f.count > 0);

  const fillerPenalty = fillerWords.reduce((sum, f) => sum + f.count * 3, 0);
  const overall = Math.max(62, Math.min(90, 84 - fillerPenalty));

  return {
    question,
    transcript: cleanTranscript,
    overallScore: overall,
    scores: {
      grammar: 82,
      fluency: Math.max(58, 86 - fillerPenalty),
      clarity: 80,
      structure: 76,
    },
    wpm: computeWpm(cleanTranscript, durationSec),
    toneLabel:
      fillerWords.length > 2 ? "Conversational (Watch Fillers)" : "Clear & Confident",
    starCheck: {
      situation: true,
      task: true,
      action: true,
      result: lower.includes("percent") || lower.includes("40") || lower.includes("built"),
    },
    fillerWords,
    grammarFixes:
      fillerWords.length > 0
        ? [
            {
              spoken: "Um, so I am currently a junior... and, like, last summer...",
              corrected: "I am currently a Computer Science junior, and last summer...",
              explanation:
                "Removing conversational fillers ('um', 'so', 'like') makes your opening sound confident and executive-ready.",
            },
          ]
        : [],
    strengths: [
      "Clear, friendly tone with relevant project and internship examples.",
      "Directly connects past experience to the target role.",
    ],
    improvements: [
      "Pause silently for half a second instead of using filler words.",
      "End with one measurable outcome or impact metric (STAR Result).",
    ],
    suggestedBetterAnswer:
      "I am a Computer Science junior with hands-on frontend experience from my internship at CampusTech Labs, where I built React and TypeScript features and improved mobile login speed by 40%. Outside of class, I built TaskFlow, a full-stack study planner with PostgreSQL. I am excited to bring that product mindset to your engineering team.",
    followUpQuestion:
      "What specific metric or user feedback confirmed that your login optimization actually worked?",
    evaluatedAt: new Date().toISOString(),
  };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const question = String(formData.get("question") || "").trim();
    const transcriptInput = String(formData.get("transcript") || "").trim();
    const durationSec = Number(formData.get("durationSec") || 0);
    const audioFile = formData.get("audio");

    if (!question) {
      return NextResponse.json(
        { error: "Interview question is required." },
        { status: 400 }
      );
    }

    const hasAudio = audioFile && audioFile instanceof File && audioFile.size > 0;
    if (!hasAudio && !transcriptInput) {
      return NextResponse.json(
        { error: "Please record an answer or provide a transcript." },
        { status: 400 }
      );
    }

    if (!hasGeminiKey()) {
      const fallback = buildDemoFallbackEvaluation(
        question,
        transcriptInput ||
          "Um, so during my internship I fixed some login bugs and, like, helped improve the page loading speed for students.",
        durationSec
      );
      return NextResponse.json({ evaluation: fallback, mode: "demo-fallback" });
    }

    const ai = getGeminiClient(hasAudio ? "v1beta" : undefined);
    const instructionPrompt = `You are an encouraging English communication and interview coach for university students.
Question asked: "${question}"

${
  hasAudio
    ? "Listen carefully to the student's spoken audio answer, transcribe it accurately (including filler words like um/uh/like), and evaluate their English speaking."
    : `Evaluate this spoken answer transcript:\n"""\n${transcriptInput.slice(0, 4000)}\n"""`
}

Return ONLY valid JSON matching the schema with:
- transcript: exact transcription of what the student said
- overallScore: 0-100
- scores: grammar, fluency, clarity, structure (0-100 each)
- toneLabel: short 2-4 word tone assessment (e.g. "Confident & Clear", "Slightly Rushed", "Warm & Conversational")
- starCheck: booleans { situation, task, action, result } indicating which STAR elements appeared in the answer
- fillerWords: detected filler words and counts
- grammarFixes: spoken, corrected, explanation
- strengths: 2 concise points
- improvements: 2 concise actionable points
- suggestedBetterAnswer: a natural, polished 3-4 sentence spoken answer
- followUpQuestion: 1 realistic follow-up interview question based specifically on what the student just said`;

    let interaction;
    if (hasAudio && audioFile instanceof File) {
      const buffer = Buffer.from(await audioFile.arrayBuffer());
      const cleanMime = (audioFile.type || "audio/webm").split(";")[0];
      interaction = await ai.interactions.create({
        model: DEFAULT_GEMINI_MODEL,
        input: [
          { type: "text", text: instructionPrompt },
          {
            type: "audio",
            data: buffer.toString("base64"),
            mime_type: cleanMime,
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: SPEECH_JSON_SCHEMA,
        },
      });
    } else {
      interaction = await ai.interactions.create({
        model: DEFAULT_GEMINI_MODEL,
        input: instructionPrompt,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: SPEECH_JSON_SCHEMA,
        },
      });
    }

    const parsed = SpeechEvaluationSchema.parse(
      extractJsonFromText(interaction.output_text || "")
    );

    const evaluation: SpeechEvaluation = {
      question,
      ...parsed,
      wpm: computeWpm(parsed.transcript, durationSec),
      evaluatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ evaluation, mode: "live-ai" });
  } catch (error) {
    console.error("evaluate-speech error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to evaluate spoken answer.",
      },
      { status: 500 }
    );
  }
}
