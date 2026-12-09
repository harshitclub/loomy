"use client";

import React, { useState } from "react";
import Editor from "@monaco-editor/react";
import {
  BookOpen,
  Bug,
  CheckCircle2,
  Gauge,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from "lucide-react";
import { CODING_PROBLEMS } from "@/data/seed";
import { useDemoStore } from "@/lib/demo-store";
import {
  CodeRunResult,
  CodingFeedback,
  CodingLanguage,
  CodingTutorMode,
} from "@/types/loomy";

const LANGUAGE_LABELS: Record<CodingLanguage, string> = {
  javascript: "JavaScript",
  python: "Python",
  java: "Java",
  cpp: "C++",
};

function normalizeOutput(val: string): string {
  return val.replace(/\s+/g, "").toLowerCase();
}

function executeJavaScriptLocally(code: string): CodeRunResult {
  const start = performance.now();
  const logs: string[] = [];
  const errs: string[] = [];
  const mockConsole = {
    log: (...args: unknown[]) =>
      logs.push(
        args
          .map((a) => (typeof a === "string" ? a : JSON.stringify(a)))
          .join(" ")
      ),
    error: (...args: unknown[]) => errs.push(args.map(String).join(" ")),
    warn: (...args: unknown[]) => logs.push(args.map(String).join(" ")),
  };
  try {
    const fn = new Function("console", code);
    fn(mockConsole);
    return {
      stdout: logs.join("\n"),
      stderr: errs.join("\n"),
      exitCode: errs.length > 0 ? 1 : 0,
      executionTimeMs: Math.max(1, Math.round(performance.now() - start)),
    };
  } catch (err) {
    return {
      stdout: logs.join("\n"),
      stderr: err instanceof Error ? err.message : String(err),
      exitCode: 1,
      executionTimeMs: Math.max(1, Math.round(performance.now() - start)),
    };
  }
}

export default function CodingHelperPage() {
  const { state, markProblemPracticed, incrementCodingHelp } = useDemoStore();
  const [selectedProblemId, setSelectedProblemId] = useState(CODING_PROBLEMS[0].id);
  const [language, setLanguage] = useState<CodingLanguage>("javascript");
  const [code, setCode] = useState(CODING_PROBLEMS[0].starterCode.javascript);

  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<CodeRunResult | null>(null);
  const [runError, setRunError] = useState<string | null>(null);

  const [tutorLoading, setTutorLoading] = useState<CodingTutorMode | null>(null);
  const [feedback, setFeedback] = useState<CodingFeedback | null>(null);
  const [tutorNote, setTutorNote] = useState<string | null>(null);

  const problem =
    CODING_PROBLEMS.find((p) => p.id === selectedProblemId) || CODING_PROBLEMS[0];

  const handleSelectProblem = (id: string) => {
    const next = CODING_PROBLEMS.find((p) => p.id === id);
    if (!next) return;
    setSelectedProblemId(id);
    setCode(next.starterCode[language]);
    setRunResult(null);
    setRunError(null);
    setFeedback(null);
  };

  const handleSelectLanguage = (nextLang: CodingLanguage) => {
    setLanguage(nextLang);
    setCode(problem.starterCode[nextLang]);
    setRunResult(null);
    setRunError(null);
  };

  const handleResetStarter = () => {
    setCode(problem.starterCode[language]);
    setRunResult(null);
    setRunError(null);
  };

  const handleRunCode = async () => {
    setRunning(true);
    setRunError(null);
    setRunResult(null);

    if (language === "javascript") {
      const result = executeJavaScriptLocally(code);
      setRunResult(result);
      if (result.exitCode === 0) {
        markProblemPracticed(problem.id);
      }
      setRunning(false);
      return;
    }

    try {
      const res = await fetch("/api/run-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Execution failed.");
      }
      setRunResult(data);
      if (data.exitCode === 0) {
        markProblemPracticed(problem.id);
      }
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Could not run code.");
    } finally {
      setRunning(false);
    }
  };

  const handleAskTutor = async (mode: CodingTutorMode) => {
    setTutorLoading(mode);
    setTutorNote(null);
    try {
      const res = await fetch("/api/coding-helper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          problemTitle: problem.title,
          problemDescription: problem.description,
          language,
          code,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Tutor request failed.");
      }
      setFeedback(data.feedback);
      incrementCodingHelp();
      if (data.mode === "demo-fallback") {
        setTutorNote("Demo Fallback Mode (add GEMINI_API_KEY in .env.local for live AI).");
      }
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Tutor request failed.");
    } finally {
      setTutorLoading(null);
    }
  };

  const stdoutLines = (runResult?.stdout || "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-block rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0a2558]">
            Campus Sutras &bull; DSA Lab
          </span>
          <h1 className="mt-1.5 text-2xl font-bold text-[#0a2558]">Coding Helper</h1>
          <p className="text-sm text-slate-600">
            Practice interview problems, verify sample test cases, and get AI hints, explanations,
            or Big-O reviews.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <div className="text-xs font-semibold text-slate-600">
            Progress: {state.solvedProblemIds.length}/{CODING_PROBLEMS.length} Problems Run
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {CODING_PROBLEMS.map((p) => {
              const active = p.id === problem.id;
              const solved = state.solvedProblemIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectProblem(p.id)}
                  className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0a2558] text-white border-[#0a2558]"
                      : "bg-white text-slate-700 border-slate-200 hover:border-[#0a2558]"
                  }`}
                >
                  {solved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  {p.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Problem Statement & Test Cases & AI Feedback */}
        <div className="xl:col-span-5 space-y-5">
          <div className="rounded-md bg-white p-5 border border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0a2558]">{problem.title}</h2>
              <span
                className={`rounded px-2.5 py-0.5 text-xs font-semibold border ${
                  problem.difficulty === "Easy"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                {problem.difficulty}
              </span>
            </div>
            <p className="text-xs font-semibold text-sky-700">{problem.topic}</p>
            <p className="text-sm text-slate-700 leading-relaxed">{problem.description}</p>

            <div className="space-y-2.5 pt-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Sample Test Cases
              </h3>
              {problem.testCases.map((tc, i) => {
                const actual = stdoutLines[i];
                const hasRun = Boolean(runResult && runResult.exitCode === 0);
                const passed =
                  hasRun &&
                  actual !== undefined &&
                  normalizeOutput(actual) === normalizeOutput(tc.expectedOutput);

                return (
                  <div
                    key={i}
                    className="rounded bg-slate-50 border border-slate-200 p-3 text-xs font-mono space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-sans font-semibold text-slate-500">
                        Case #{i + 1}
                      </span>
                      {hasRun && (
                        <span
                          className={`inline-flex items-center gap-1 font-sans font-semibold ${
                            passed ? "text-emerald-700" : "text-amber-700"
                          }`}
                        >
                          {passed ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Passed
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3.5 w-3.5" />
                              Check Output
                            </>
                          )}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-500">Input: </span>
                      <span className="text-slate-900">{tc.input}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Expected: </span>
                      <span className="text-emerald-700 font-semibold">{tc.expectedOutput}</span>
                    </div>
                    {hasRun && actual !== undefined && (
                      <div>
                        <span className="text-slate-500">Your Output: </span>
                        <span className="text-[#0a2558] font-semibold">{actual}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Tutor Feedback Card */}
          {feedback && (
            <div className="rounded-md bg-sky-50/70 border border-sky-200 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0a2558]">
                  AI Tutor &bull; {feedback.mode}
                </span>
                {(feedback.timeComplexity || feedback.spaceComplexity) && (
                  <span className="text-xs font-mono bg-white px-2.5 py-0.5 rounded border border-sky-200 text-[#0a2558]">
                    Time: {feedback.timeComplexity || "—"} &bull; Space:{" "}
                    {feedback.spaceComplexity || "—"}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-[#0a2558]">{feedback.headline}</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{feedback.guidance}</p>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc list-inside">
                {feedback.keyPoints.map((pt, i) => (
                  <li key={i}>{pt}</li>
                ))}
              </ul>
              {tutorNote && <p className="text-[11px] text-amber-700 pt-1">{tutorNote}</p>}
            </div>
          )}
        </div>

        {/* Right: Editor, Run Console & Tutor Buttons */}
        <div className="xl:col-span-7 space-y-4">
          <div className="rounded-md bg-white border border-slate-200 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#061b40] text-white">
              <div className="flex items-center gap-2">
                <select
                  value={language}
                  onChange={(e) => handleSelectLanguage(e.target.value as CodingLanguage)}
                  className="rounded bg-[#0a2558] border border-white/20 px-3 py-1.5 text-xs font-medium text-white focus:outline-none"
                >
                  {(Object.keys(LANGUAGE_LABELS) as CodingLanguage[]).map((lang) => (
                    <option key={lang} value={lang}>
                      {LANGUAGE_LABELS[lang]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleResetStarter}
                  className="inline-flex items-center gap-1 rounded bg-[#0a2558] hover:bg-[#123c8a] border border-white/15 px-2.5 py-1.5 text-xs text-slate-200 cursor-pointer"
                  title="Reset starter code"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleAskTutor("hint")}
                  disabled={tutorLoading !== null}
                  className="inline-flex items-center gap-1.5 rounded bg-[#0a2558] hover:bg-[#123c8a] border border-white/15 px-2.5 py-1.5 text-xs font-medium text-amber-300 cursor-pointer disabled:opacity-50"
                >
                  {tutorLoading === "hint" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Lightbulb className="h-3.5 w-3.5" />
                  )}
                  Hint
                </button>
                <button
                  type="button"
                  onClick={() => handleAskTutor("debug")}
                  disabled={tutorLoading !== null}
                  className="inline-flex items-center gap-1.5 rounded bg-[#0a2558] hover:bg-[#123c8a] border border-white/15 px-2.5 py-1.5 text-xs font-medium text-rose-300 cursor-pointer disabled:opacity-50"
                >
                  {tutorLoading === "debug" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bug className="h-3.5 w-3.5" />
                  )}
                  Debug
                </button>
                <button
                  type="button"
                  onClick={() => handleAskTutor("explain")}
                  disabled={tutorLoading !== null}
                  className="inline-flex items-center gap-1.5 rounded bg-[#0a2558] hover:bg-[#123c8a] border border-white/15 px-2.5 py-1.5 text-xs font-medium text-emerald-300 cursor-pointer disabled:opacity-50"
                >
                  {tutorLoading === "explain" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <BookOpen className="h-3.5 w-3.5" />
                  )}
                  Explain
                </button>
                <button
                  type="button"
                  onClick={() => handleAskTutor("review")}
                  disabled={tutorLoading !== null}
                  className="inline-flex items-center gap-1.5 rounded bg-[#0a2558] hover:bg-[#123c8a] border border-white/15 px-2.5 py-1.5 text-xs font-medium text-[#38bdf8] cursor-pointer disabled:opacity-50"
                >
                  {tutorLoading === "review" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Gauge className="h-3.5 w-3.5" />
                  )}
                  Complexity
                </button>
                <button
                  type="button"
                  onClick={handleRunCode}
                  disabled={running}
                  className="inline-flex items-center gap-1.5 rounded bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-50"
                >
                  {running ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  Run Code
                </button>
              </div>
            </div>

            <div className="h-[360px]">
              <Editor
                height="100%"
                language={language === "cpp" ? "cpp" : language}
                theme="vs-dark"
                value={code}
                onChange={(val) => setCode(val || "")}
                options={{
                  minimap: { enabled: false },
                  fontSize: 13,
                  scrollBeyondLastLine: false,
                  padding: { top: 12 },
                }}
              />
            </div>
          </div>

          {/* Output Console */}
          <div className="rounded-md bg-[#061b40] text-slate-100 p-4 border border-[#0a2558]">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Terminal className="h-3.5 w-3.5 text-[#38bdf8]" />
                Output Console
              </span>
              {runResult?.executionTimeMs !== undefined && (
                <span>{runResult.executionTimeMs} ms</span>
              )}
            </div>
            {runError ? (
              <pre className="text-xs font-mono text-rose-400 whitespace-pre-wrap">{runError}</pre>
            ) : !runResult ? (
              <p className="text-xs text-slate-400">
                Click <strong>Run Code</strong> to execute your solution against sample inputs.
              </p>
            ) : (
              <div className="space-y-1 text-xs font-mono">
                {runResult.stdout && (
                  <pre className="text-emerald-400 whitespace-pre-wrap">{runResult.stdout}</pre>
                )}
                {runResult.stderr && (
                  <pre className="text-rose-400 whitespace-pre-wrap">{runResult.stderr}</pre>
                )}
                {!runResult.stdout && !runResult.stderr && (
                  <span className="text-slate-400">(No output)</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
