export interface BulletRewrite {
  original: string;
  improved: string;
  reason: string;
}

export interface ResumeSectionScores {
  impact: number;
  skillsMatch: number;
  clarity: number;
  formatting: number;
}

export interface ResumeAnalysis {
  atsScore: number;
  sectionScores?: ResumeSectionScores;
  summary: string;
  matchedKeywords: string[];
  missingKeywords: string[];
  bulletRewrites: BulletRewrite[];
  formattingTips: string[];
  tailoredInterviewQuestions: string[];
  analyzedAt: string;
  targetRole?: string;
}

export type CodingLanguage = "javascript" | "python" | "java" | "cpp";

export interface CodingTestCase {
  input: string;
  expectedOutput: string;
}

export interface CodingProblem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium";
  topic: string;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  starterCode: Record<CodingLanguage, string>;
  testCases: CodingTestCase[];
}

export type CodingTutorMode = "hint" | "debug" | "review" | "explain";

export interface CodingFeedback {
  mode: CodingTutorMode;
  headline: string;
  guidance: string;
  keyPoints: string[];
  timeComplexity?: string;
  spaceComplexity?: string;
}

export interface CodeRunResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  executionTimeMs?: number;
}

export type InterviewCategory = "hr" | "technical" | "resume";

export interface InterviewQuestion {
  id: string;
  category: InterviewCategory;
  question: string;
  tip: string;
  sampleAnswer: string;
}

export interface GrammarFix {
  spoken: string;
  corrected: string;
  explanation: string;
}

export interface StarChecklist {
  situation: boolean;
  task: boolean;
  action: boolean;
  result: boolean;
}

export interface SpeechEvaluation {
  question: string;
  transcript: string;
  overallScore: number;
  scores: {
    grammar: number;
    fluency: number;
    clarity: number;
    structure: number;
  };
  wpm?: number;
  toneLabel?: string;
  starCheck?: StarChecklist;
  fillerWords: { word: string; count: number }[];
  grammarFixes: GrammarFix[];
  strengths: string[];
  improvements: string[];
  suggestedBetterAnswer: string;
  followUpQuestion?: string;
  evaluatedAt: string;
}

export interface DemoState {
  studentName: string;
  targetRole: string;
  resumeText: string;
  jobDescription: string;
  resumeAnalysis: ResumeAnalysis | null;
  solvedProblemIds: string[];
  codingNotesCount: number;
  interviewHistory: SpeechEvaluation[];
}
