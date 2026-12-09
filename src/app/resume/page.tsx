"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import {
  ROLE_JD_PRESETS,
  SAMPLE_JOB_DESCRIPTION,
  SAMPLE_RESUME_TEXT,
} from "@/data/seed";
import { ResumeScanSvg } from "@/components/StudioSvgs";

export default function ResumeAnalyzerPage() {
  const { state, setResumeInputs, saveResumeAnalysis } = useDemoStore();
  const [resumeText, setResumeText] = useState(state.resumeText);
  const [jobDescription, setJobDescription] = useState(state.jobDescription);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modeNote, setModeNote] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);

  const analysis = state.resumeAnalysis;

  const handleLoadSample = () => {
    setSelectedFile(null);
    setResumeText(SAMPLE_RESUME_TEXT);
    setJobDescription(SAMPLE_JOB_DESCRIPTION);
    setResumeInputs(SAMPLE_RESUME_TEXT, SAMPLE_JOB_DESCRIPTION);
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setModeNote(null);

    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append("file", selectedFile);
      } else {
        formData.append("resumeText", resumeText);
      }
      formData.append("jobDescription", jobDescription);

      const res = await fetch("/api/analyze-resume", {
        method: "POST",
        body: formData,
      });

      const raw = await res.text();
      let data;
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        throw new Error(`Server returned HTTP ${res.status}. Please try again.`);
      }

      if (!res.ok) {
        throw new Error(data.error || `Analysis failed (HTTP ${res.status}).`);
      }

      if (data.extractedText) {
        setResumeText(data.extractedText);
        setResumeInputs(data.extractedText, jobDescription);
      } else {
        setResumeInputs(resumeText, jobDescription);
      }

      saveResumeAnalysis(data.analysis);
      if (data.mode === "demo-fallback") {
        setModeNote(
          "Running in built-in Demo Mode (add GEMINI_API_KEY in .env.local for live AI)."
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCopyFullReport = async () => {
    if (!analysis) return;
    const report = [
      `Campus Sutras Resume Report — ATS Score: ${analysis.atsScore}/100`,
      `Summary: ${analysis.summary}`,
      `Matched Keywords: ${analysis.matchedKeywords.join(", ")}`,
      `Missing Keywords: ${analysis.missingKeywords.join(", ")}`,
      `Formatting Tips:\n${analysis.formattingTips.map((t) => `- ${t}`).join("\n")}`,
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(report);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 1800);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <span className="inline-block rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0a2558]">
            Campus Sutras &bull; ATS Studio
          </span>
          <h1 className="mt-1.5 text-2xl font-bold text-[#0a2558]">Resume Analyzer</h1>
          <p className="text-sm text-slate-600">
            Upload a PDF or paste your resume to get an ATS match score, section breakdown,
            keyword gaps, and bullet rewrites.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {analysis && (
            <button
              type="button"
              onClick={handleCopyFullReport}
              className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0a2558] hover:border-[#0a2558] cursor-pointer"
            >
              {copiedReport ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedReport ? "Copied Report" : "Copy Report"}
            </button>
          )}
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 rounded border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0a2558] hover:border-[#0a2558] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-sky-600" />
            Load Sample Resume &amp; JD
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Input Form */}
        <form
          onSubmit={handleAnalyze}
          className="xl:col-span-5 rounded-md bg-white p-5 border border-slate-200 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              1. Upload PDF (Optional)
            </label>
            <label className="flex flex-col items-center justify-center gap-1.5 rounded border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center cursor-pointer hover:border-[#0a2558] hover:bg-sky-50/30 transition-colors">
              <Upload className="h-5 w-5 text-[#0a2558]" />
              <span className="text-xs font-medium text-slate-700">
                {selectedFile ? selectedFile.name : "Click to choose a PDF resume (max 5 MB)"}
              </span>
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setSelectedFile(file);
                }}
              />
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                2. Resume Text
              </label>
              {selectedFile && (
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="text-xs text-[#0a2558] hover:underline cursor-pointer"
                >
                  Clear PDF &amp; use text
                </button>
              )}
            </div>
            <textarea
              rows={7}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              disabled={Boolean(selectedFile)}
              placeholder="Paste your resume text here..."
              className="w-full rounded border border-slate-200 p-3 text-xs font-mono text-slate-800 focus:border-[#0a2558] focus:outline-none disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                3. Target Job Description
              </label>
              <div className="flex items-center gap-1 flex-wrap">
                {ROLE_JD_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setJobDescription(preset.jd)}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold text-[#0a2558] hover:border-[#0a2558] cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <textarea
              rows={5}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description you are targeting..."
              className="w-full rounded border border-slate-200 p-3 text-xs text-slate-800 focus:border-[#0a2558] focus:outline-none"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded bg-[#0a2558] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#061b40] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Resume...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#38bdf8]" />
                Analyze Resume
              </>
            )}
          </button>
        </form>

        {/* Results Panel */}
        <div className="xl:col-span-7 space-y-5">
          {modeNote && (
            <div className="rounded bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-800">
              {modeNote}
            </div>
          )}

          {!analysis ? (
            <div className="rounded-md bg-white border border-slate-200 p-10 text-center flex flex-col items-center justify-center min-h-[420px]">
              <ResumeScanSvg className="w-44 h-auto" />
              <h2 className="mt-3 text-base font-bold text-[#0a2558]">Ready to Analyze</h2>
              <p className="mt-1 text-sm text-slate-500 max-w-md">
                Click <strong>Analyze Resume</strong> on the left to evaluate the pre-loaded
                student resume, or switch target role presets to compare ATS scores.
              </p>
            </div>
          ) : (
            <>
              {/* Score & Section Breakdown */}
              <div className="rounded-md bg-white p-5 border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <div className="flex items-center justify-center h-24 w-24 rounded bg-[#0a2558] text-white shrink-0">
                    <div className="text-center">
                      <div className="text-3xl font-extrabold">{analysis.atsScore}</div>
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#38bdf8]">
                        ATS Score
                      </div>
                    </div>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#0a2558]">Recruiter Summary</h2>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {analysis.summary}
                    </p>
                  </div>
                </div>

                {analysis.sectionScores && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
                    {(
                      [
                        ["Impact & Metrics", analysis.sectionScores.impact],
                        ["Skills Match", analysis.sectionScores.skillsMatch],
                        ["Clarity", analysis.sectionScores.clarity],
                        ["Formatting", analysis.sectionScores.formatting],
                      ] as const
                    ).map(([label, val]) => (
                      <div
                        key={label}
                        className="rounded border border-slate-200 bg-slate-50 p-2.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600">{label}</span>
                          <span className="font-bold text-[#0a2558]">{val}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full rounded bg-slate-200 overflow-hidden">
                          <div
                            className="h-full bg-[#0a2558]"
                            style={{ width: `${val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Keywords */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-md bg-white p-5 border border-slate-200">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                    Matched Keywords ({analysis.matchedKeywords.length})
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {analysis.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-md bg-white p-5 border border-slate-200">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                    Missing / Recommended ({analysis.missingKeywords.length})
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {analysis.missingKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded bg-rose-50 border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-800"
                      >
                        + {kw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bullet Rewrites */}
              <div className="rounded-md bg-white p-5 border border-slate-200 space-y-3">
                <h3 className="text-base font-bold text-[#0a2558]">
                  High-Impact Bullet Rewrites
                </h3>
                <div className="space-y-3">
                  {analysis.bulletRewrites.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                    >
                      <p className="text-xs text-slate-500 line-through">{item.original}</p>
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-sm font-medium text-slate-900">{item.improved}</p>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.improved, idx)}
                          className="p-1.5 rounded border border-slate-200 bg-white text-slate-600 hover:text-[#0a2558] shrink-0 cursor-pointer"
                          title="Copy improved bullet"
                        >
                          {copiedIdx === idx ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-[#0a2558] font-medium">{item.reason}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Formatting & ATS Checklist */}
              {analysis.formattingTips.length > 0 && (
                <div className="rounded-md bg-white p-5 border border-slate-200 space-y-2.5">
                  <h3 className="text-sm font-bold text-[#0a2558]">
                    Formatting &amp; ATS Action Checklist
                  </h3>
                  <ul className="space-y-2">
                    {analysis.formattingTips.map((tip, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-slate-700"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Tailored Interview Questions */}
              <div className="rounded-md bg-sky-50/70 border border-sky-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[#0a2558]">
                    Tailored Interview Questions Generated
                  </h3>
                  <ul className="mt-2 space-y-1 text-xs text-slate-700 list-disc list-inside">
                    {analysis.tailoredInterviewQuestions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/interview"
                  className="inline-flex items-center gap-1.5 rounded bg-[#0a2558] px-4 py-2 text-xs font-semibold text-white hover:bg-[#061b40] shrink-0"
                >
                  Practice These
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
