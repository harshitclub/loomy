"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  FileText,
  Mic,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useDemoStore } from "@/lib/demo-store";
import { CODING_PROBLEMS } from "@/data/seed";
import { HeroIllustrationSvg } from "@/components/StudioSvgs";

export default function DashboardPage() {
  const { state } = useDemoStore();

  const atsScore = state.resumeAnalysis?.atsScore ?? null;
  const solvedCount = state.solvedProblemIds.length;
  const totalProblems = CODING_PROBLEMS.length;
  const avgSpeakingScore =
    state.interviewHistory.length > 0
      ? Math.round(
          state.interviewHistory.reduce((acc, item) => acc + item.overallScore, 0) /
            state.interviewHistory.length
        )
      : null;

  return (
    <div className="space-y-6">
      {/* Compact App Welcome Banner */}
      <section className="rounded-md bg-gradient-to-r from-[#061b40] via-[#0a2558] to-[#0e3272] p-6 sm:p-7 text-white border border-[#061b40]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
              <Sparkles className="h-3 w-3 text-[#38bdf8]" />
              Campus Sutras &bull; Career Studio
            </div>
            <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, <span className="text-[#38bdf8]">{state.studentName}</span>
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Your placement workspace to optimize resumes, practice DSA coding, and sharpen
              spoken English for technical &amp; HR interviews.
            </p>
            <div className="mt-4">
              <Link
                href="/resume"
                className="inline-flex items-center justify-center gap-2 rounded bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#0a2558] hover:bg-slate-100 transition-colors"
              >
                Start Demo Flow
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="hidden sm:block w-full max-w-[320px] shrink-0">
            <HeroIllustrationSvg className="w-full h-auto" />
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-md bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Resume ATS Score
            </span>
            <span className="p-2 rounded border border-slate-200 bg-slate-50 text-[#0a2558]">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#0a2558]">
              {atsScore !== null ? `${atsScore}/100` : "—"}
            </span>
            <span className="text-xs text-slate-500">
              {atsScore !== null ? "Analyzed" : "Not analyzed yet"}
            </span>
          </div>
        </div>

        <div className="rounded-md bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Coding Practice
            </span>
            <span className="p-2 rounded border border-slate-200 bg-slate-50 text-[#0a2558]">
              <Code2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#0a2558]">
              {solvedCount}/{totalProblems}
            </span>
            <span className="text-xs text-slate-500">
              problems run &bull; {state.codingNotesCount} AI tutor hints
            </span>
          </div>
        </div>

        <div className="rounded-md bg-white p-5 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              English Speaking Score
            </span>
            <span className="p-2 rounded border border-slate-200 bg-slate-50 text-[#0a2558]">
              <Mic className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#0a2558]">
              {avgSpeakingScore !== null ? `${avgSpeakingScore}/100` : "—"}
            </span>
            <span className="text-xs text-slate-500">
              {state.interviewHistory.length} session(s) completed
            </span>
          </div>
        </div>
      </section>

      {/* Cross-Module Smart Banner */}
      {state.resumeAnalysis && (
        <section className="rounded-md border border-sky-200 bg-sky-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <TrendingUp className="h-5 w-5 text-[#0a2558] mt-0.5 shrink-0" />
            <div>
              <h2 className="text-sm font-bold text-[#0a2558]">
                Resume-Aware Interview Questions Ready
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                We generated {state.resumeAnalysis.tailoredInterviewQuestions.length} custom
                questions based on your uploaded resume. Practice answering them aloud now!
              </p>
            </div>
          </div>
          <Link
            href="/interview"
            className="inline-flex items-center gap-1.5 rounded bg-[#0a2558] px-4 py-2 text-xs font-semibold text-white hover:bg-[#061b40] transition-colors shrink-0"
          >
            Practice Resume Questions
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      )}

      {/* Three Workspace Module Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-md bg-white p-5 border border-slate-200 flex flex-col justify-between hover:border-[#0a2558]/40 transition-colors">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded border border-slate-200 bg-slate-50 text-[#0a2558]">
              <FileText className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#0a2558]">1. Resume Analyzer</h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
              Upload a PDF resume or paste text against a target job description for an instant ATS
              score, missing keywords, and AI bullet rewrites.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                In-memory PDF extraction
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Generates custom interview questions
              </li>
            </ul>
          </div>
          <Link
            href="/resume"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded bg-[#0a2558] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#061b40] transition-colors"
          >
            Open Resume Analyzer
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-md bg-white p-5 border border-slate-200 flex flex-col justify-between hover:border-[#0a2558]/40 transition-colors">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded border border-slate-200 bg-slate-50 text-[#0a2558]">
              <Code2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#0a2558]">2. Coding Helper</h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
              Solve curated DSA problems in an interactive Monaco code editor, run real code, and
              ask the AI tutor for hints, bug checks, or complexity reviews.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Python, JavaScript, Java &amp; C++
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Hint, Debug &amp; Complexity Review modes
              </li>
            </ul>
          </div>
          <Link
            href="/coding"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded bg-[#0a2558] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#061b40] transition-colors"
          >
            Open Coding Helper
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-md bg-white p-5 border border-slate-200 flex flex-col justify-between hover:border-[#0a2558]/40 transition-colors">
          <div>
            <div className="inline-flex h-10 w-10 items-center justify-center rounded border border-slate-200 bg-slate-50 text-[#0a2558]">
              <Mic className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-base font-bold text-[#0a2558]">
              3. English Interview Prep
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
              Record spoken answers to HR, technical, or resume-based questions and get instant
              feedback on grammar, filler words, fluency, and STAR structure.
            </p>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Live mic recording + sample answer mode
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                Audio playback of improved phrasing
              </li>
            </ul>
          </div>
          <Link
            href="/interview"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded bg-[#0a2558] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#061b40] transition-colors"
          >
            Open Interview Prep
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
