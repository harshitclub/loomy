import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  DEFAULT_GEMINI_MODEL,
  extractJsonFromText,
  getGeminiClient,
  hasGeminiKey,
} from "@/lib/gemini";
import { ResumeAnalysis } from "@/types/loomy";

const ResumeAnalysisSchema = z.object({
  atsScore: z.number().min(0).max(100),
  sectionScores: z
    .object({
      impact: z.number().min(0).max(100),
      skillsMatch: z.number().min(0).max(100),
      clarity: z.number().min(0).max(100),
      formatting: z.number().min(0).max(100),
    })
    .optional(),
  summary: z.string(),
  matchedKeywords: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  bulletRewrites: z.array(
    z.object({
      original: z.string(),
      improved: z.string(),
      reason: z.string(),
    })
  ),
  formattingTips: z.array(z.string()),
  tailoredInterviewQuestions: z.array(z.string()),
});

const RESUME_JSON_SCHEMA = {
  type: "object",
  properties: {
    atsScore: { type: "number" },
    sectionScores: {
      type: "object",
      properties: {
        impact: { type: "number" },
        skillsMatch: { type: "number" },
        clarity: { type: "number" },
        formatting: { type: "number" },
      },
      required: ["impact", "skillsMatch", "clarity", "formatting"],
    },
    summary: { type: "string" },
    matchedKeywords: { type: "array", items: { type: "string" } },
    missingKeywords: { type: "array", items: { type: "string" } },
    bulletRewrites: {
      type: "array",
      items: {
        type: "object",
        properties: {
          original: { type: "string" },
          improved: { type: "string" },
          reason: { type: "string" },
        },
        required: ["original", "improved", "reason"],
      },
    },
    formattingTips: { type: "array", items: { type: "string" } },
    tailoredInterviewQuestions: { type: "array", items: { type: "string" } },
  },
  required: [
    "atsScore",
    "sectionScores",
    "summary",
    "matchedKeywords",
    "missingKeywords",
    "bulletRewrites",
    "formattingTips",
    "tailoredInterviewQuestions",
  ],
};

function buildDemoFallbackAnalysis(
  resumeText: string,
  jobDescription: string
): ResumeAnalysis {
  const lowerResume = resumeText.toLowerCase();
  const jdWords = [
    "TypeScript",
    "React",
    "Next.js",
    "REST",
    "GraphQL",
    "SQL",
    "Git",
    "Docker",
    "Jest",
    "Playwright",
    "CI/CD",
    "Python",
    "Node.js",
    "PostgreSQL",
  ];

  const matchedKeywords = jdWords.filter((kw) =>
    lowerResume.includes(kw.toLowerCase())
  );
  const missingKeywords = jdWords.filter(
    (kw) =>
      !lowerResume.includes(kw.toLowerCase()) &&
      (jobDescription.toLowerCase().includes(kw.toLowerCase()) ||
        ["GraphQL", "Jest", "CI/CD"].includes(kw))
  );

  const score = Math.min(
    92,
    Math.max(58, 55 + matchedKeywords.length * 3 - missingKeywords.length * 2)
  );

  return {
    atsScore: score,
    sectionScores: {
      impact: 64,
      skillsMatch: Math.min(94, 55 + matchedKeywords.length * 4),
      clarity: 82,
      formatting: 86,
    },
    summary:
      "Strong foundational full-stack skill set with React, TypeScript, and Next.js, but several experience bullets lack measurable impact metrics and automated testing keywords.",
    matchedKeywords:
      matchedKeywords.length > 0
        ? matchedKeywords
        : ["React", "TypeScript", "JavaScript", "Git"],
    missingKeywords:
      missingKeywords.length > 0
        ? missingKeywords
        : ["Automated Testing (Jest/Playwright)", "CI/CD", "Performance Metrics"],
    bulletRewrites: [
      {
        original: "Worked on the student portal frontend using React and TypeScript.",
        improved:
          "Engineered 6+ accessible React and TypeScript student portal views, reducing UI regression bugs by 30%.",
        reason: "Replaces passive 'Worked on' with an action verb and concrete scope.",
      },
      {
        original: "Fixed bugs in the login page and helped improve page loading.",
        improved:
          "Eliminated redundant auth API calls on the login page, cutting initial load time by 40% for mobile students.",
        reason: "Quantifies the performance improvement mentioned in the job description.",
      },
      {
        original: "Built a web app where students can track assignments and deadlines.",
        improved:
          "Architected TaskFlow (React, Node.js, PostgreSQL) with JWT authentication and calendar sync for 100+ active study tasks.",
        reason: "Highlights architecture, tech stack, and user-facing scale.",
      },
    ],
    formattingTips: [
      "Lead every bullet with a strong action verb (Engineered, Architected, Reduced) and add at least one metric.",
      "Move your strongest technical project above Teaching Assistant experience if applying for SWE roles.",
      "Add a concise 2-line Summary at the top tailored to Full-Stack Internships.",
    ],
    tailoredInterviewQuestions: [
      "Walk me through how you improved page loading on the CampusTech Labs login page.",
      "In TaskFlow, how did you design the PostgreSQL schema for assignments and user authentication?",
      "What challenges did you face integrating REST APIs with TypeScript in the student portal?",
    ],
    analyzedAt: new Date().toISOString(),
  };
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const resumeText = String(formData.get("resumeText") || "").trim();
    const jobDescription = String(formData.get("jobDescription") || "").trim();

    const hasPdf = file && file instanceof File && file.size > 0;
    if (hasPdf && file instanceof File && file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "PDF file must be under 5 MB." },
        { status: 400 }
      );
    }

    if (!hasPdf && (!resumeText || resumeText.length < 40)) {
      return NextResponse.json(
        {
          error:
            "Please upload a PDF resume or paste at least 40 characters of resume text.",
        },
        { status: 400 }
      );
    }

    if (!hasGeminiKey()) {
      const fallback = buildDemoFallbackAnalysis(
        resumeText || "React TypeScript Next.js Node.js SQL Git",
        jobDescription
      );
      return NextResponse.json({
        analysis: fallback,
        extractedText: resumeText || undefined,
        mode: "demo-fallback",
      });
    }

    const baseInstructions = `You are an expert technical recruiter and ATS resume coach.
Analyze the student's resume against the target job description.
Return ONLY valid JSON matching the schema:
- atsScore: number from 0 to 100
- sectionScores: { impact, skillsMatch, clarity, formatting } (0 to 100 each)
- summary: 2 concise sentences on recruiter impression
- matchedKeywords: 6-12 keywords found in both resume and JD
- missingKeywords: 3-8 important JD keywords missing from resume
- bulletRewrites: 3 high-impact rewrites (original, improved, reason)
- formattingTips: 3 concise actionable tips
- tailoredInterviewQuestions: 3 specific technical/behavioral interview questions referencing projects or skills in this resume

TARGET JOB DESCRIPTION:
"""
${(jobDescription || "Software Engineer Intern (Full-Stack)").slice(0, 6000)}
"""`;

    let interaction;
    if (hasPdf && file instanceof File) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const ai = getGeminiClient("v1beta");
      interaction = await ai.interactions.create({
        model: DEFAULT_GEMINI_MODEL,
        input: [
          {
            type: "text",
            text: `${baseInstructions}\n\nAnalyze the attached PDF resume document.`,
          },
          {
            type: "document",
            data: buffer.toString("base64"),
            mime_type: "application/pdf",
          },
        ],
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RESUME_JSON_SCHEMA,
        },
      });
    } else {
      const ai = getGeminiClient();
      interaction = await ai.interactions.create({
        model: DEFAULT_GEMINI_MODEL,
        input: `${baseInstructions}\n\nRESUME:\n"""\n${resumeText.slice(0, 12000)}\n"""`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RESUME_JSON_SCHEMA,
        },
      });
    }

    const rawText = interaction.output_text || "";
    const parsed = ResumeAnalysisSchema.parse(extractJsonFromText(rawText));

    const analysis: ResumeAnalysis = {
      ...parsed,
      analyzedAt: new Date().toISOString(),
    };

    return NextResponse.json({
      analysis,
      extractedText: hasPdf ? undefined : resumeText,
      mode: "live-ai",
    });
  } catch (error) {
    console.error("analyze-resume error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to analyze resume.",
      },
      { status: 500 }
    );
  }
}
