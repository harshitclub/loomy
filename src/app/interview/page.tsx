"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquare,
  Mic,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";
import { INTERVIEW_QUESTIONS } from "@/data/seed";
import { useDemoStore } from "@/lib/demo-store";
import {
  InterviewCategory,
  InterviewQuestion,
  SpeechEvaluation,
} from "@/types/loomy";
import { VoiceCoachSvg } from "@/components/StudioSvgs";

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function InterviewPrepPage() {
  const { state, addInterviewEvaluation } = useDemoStore();
  const [category, setCategory] = useState<InterviewCategory>("hr");
  const [selectedId, setSelectedId] = useState<string>(INTERVIEW_QUESTIONS[0].id);
  const [customFollowUp, setCustomFollowUp] = useState<string | null>(null);

  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveCaptions, setLiveCaptions] = useState("");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<SpeechEvaluation | null>(
    state.interviewHistory[0] || null
  );
  const [error, setError] = useState<string | null>(null);
  const [modeNote, setModeNote] = useState<string | null>(null);
  const [speakingTts, setSpeakingTts] = useState<"question" | "answer" | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const speechRecRef = useRef<BrowserSpeechRecognition | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const resumeQuestions: InterviewQuestion[] =
    state.resumeAnalysis?.tailoredInterviewQuestions.map((q, idx) => ({
      id: `resume-${idx}`,
      category: "resume",
      question: q,
      tip: "Reference the specific project, your personal contribution, and a measurable result.",
      sampleAnswer:
        "In that project, I focused on identifying the main bottleneck first, collaborated with my team on a clean architecture, and verified the improvement with real user testing.",
    })) || [];

  const allQuestions = [...INTERVIEW_QUESTIONS, ...resumeQuestions];
  const filteredQuestions = allQuestions.filter((q) => q.category === category);
  const baseQuestion =
    filteredQuestions.find((q) => q.id === selectedId) ||
    filteredQuestions[0] ||
    INTERVIEW_QUESTIONS[0];

  const activeQuestionText = customFollowUp || baseQuestion.question;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [audioUrl]);

  const handleCategoryChange = (next: InterviewCategory) => {
    setCategory(next);
    setCustomFollowUp(null);
    const first = allQuestions.find((q) => q.category === next);
    if (first) setSelectedId(first.id);
    setError(null);
  };

  const speakText = (text: string, target: "question" | "answer") => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingTts === target) {
      window.speechSynthesis.cancel();
      setSpeakingTts(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.onend = () => setSpeakingTts(null);
    utterance.onerror = () => setSpeakingTts(null);
    setSpeakingTts(target);
    window.speechSynthesis.speak(utterance);
  };

  const startRecording = async () => {
    setError(null);
    setAudioBlob(null);
    setLiveCaptions("");
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };

      // Optional live browser captions
      const win = window as unknown as {
        SpeechRecognition?: new () => BrowserSpeechRecognition;
        webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
      };
      const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechCtor) {
        try {
          const rec = new SpeechCtor();
          rec.continuous = true;
          rec.interimResults = true;
          rec.lang = "en-US";
          rec.onresult = (event) => {
            const parts: string[] = [];
            for (let i = 0; i < event.results.length; i++) {
              parts.push(event.results[i][0].transcript);
            }
            setLiveCaptions(parts.join(" "));
          };
          rec.onerror = () => {};
          rec.start();
          speechRecRef.current = rec;
        } catch {
          // Ignore SpeechRecognition errors
        }
      }

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setElapsedSec(0);
      timerRef.current = setInterval(() => {
        setElapsedSec((s) => s + 1);
      }, 1000);
    } catch {
      setError(
        "Microphone access was blocked or unavailable. You can still click 'Use Sample Spoken Answer' below to test the AI evaluation."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
    }
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore
      }
      speechRecRef.current = null;
    }
    setRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const submitEvaluation = async (useSample: boolean) => {
    setEvaluating(true);
    setError(null);
    setModeNote(null);

    try {
      const formData = new FormData();
      formData.append("question", activeQuestionText);
      formData.append("durationSec", String(useSample ? 24 : elapsedSec));

      if (useSample) {
        formData.append("transcript", baseQuestion.sampleAnswer);
      } else if (audioBlob) {
        formData.append("audio", audioBlob, "answer.webm");
      } else {
        throw new Error("Record your answer first, or use the Sample Spoken Answer.");
      }

      const res = await fetch("/api/evaluate-speech", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Speech evaluation failed.");
      }

      setEvaluation(data.evaluation);
      addInterviewEvaluation(data.evaluation);
      if (data.mode === "demo-fallback") {
        setModeNote("Demo Fallback Mode (add GEMINI_API_KEY in .env.local for live AI).");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not evaluate speech.");
    } finally {
      setEvaluating(false);
    }
  };

  const handlePracticeFollowUp = () => {
    if (!evaluation?.followUpQuestion) return;
    setCustomFollowUp(evaluation.followUpQuestion);
    setAudioBlob(null);
    setLiveCaptions("");
    setElapsedSec(0);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const getPaceLabel = (wpm?: number) => {
    if (!wpm) return null;
    if (wpm < 105) return { label: `${wpm} WPM (Slow)`, cls: "text-amber-700 bg-amber-50 border-amber-200" };
    if (wpm <= 155) return { label: `${wpm} WPM (Ideal Pace)`, cls: "text-emerald-700 bg-emerald-50 border-emerald-200" };
    return { label: `${wpm} WPM (Fast)`, cls: "text-amber-700 bg-amber-50 border-amber-200" };
  };

  const paceInfo = getPaceLabel(evaluation?.wpm);

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <span className="inline-block rounded border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0a2558]">
          Campus Sutras &bull; Communication Lab
        </span>
        <h1 className="mt-1.5 text-2xl font-bold text-[#0a2558]">
          English Speaking &amp; Interview Prep
        </h1>
        <p className="text-sm text-slate-600">
          Practice answering interview questions aloud with live captions, STAR structure checks,
          WPM pacing, and AI follow-up questions.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "hr", label: "HR Behavioral" },
              { id: "technical", label: "Technical" },
              {
                id: "resume",
                label: `From Your Resume (${resumeQuestions.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={tab.id === "resume" && resumeQuestions.length === 0}
              onClick={() => handleCategoryChange(tab.id)}
              className={`rounded px-4 py-2 text-xs font-semibold border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                category === tab.id
                  ? "bg-[#0a2558] text-white border-[#0a2558]"
                  : "bg-white text-slate-700 border-slate-200 hover:border-[#0a2558]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {state.interviewHistory.length > 0 && (
          <span className="text-xs font-medium text-slate-500">
            {state.interviewHistory.length} recorded session(s) saved
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Question, Recorder & History */}
        <div className="xl:col-span-5 space-y-5">
          <div className="rounded-md bg-white p-5 border border-slate-200 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Select Question
              </label>
              <select
                value={baseQuestion.id}
                onChange={(e) => {
                  setSelectedId(e.target.value);
                  setCustomFollowUp(null);
                }}
                className="w-full rounded border border-slate-200 px-3 py-2 text-sm text-slate-900 bg-white focus:border-[#0a2558] focus:outline-none"
              >
                {filteredQuestions.map((q) => (
                  <option key={q.id} value={q.id}>
                    {q.question}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded bg-sky-50/70 border border-sky-200 p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  {customFollowUp && (
                    <span className="inline-block mb-1 rounded bg-[#0a2558] px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                      Follow-Up Question
                    </span>
                  )}
                  <p className="text-base font-bold text-[#0a2558]">{activeQuestionText}</p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(activeQuestionText, "question")}
                  className="p-2 rounded border border-sky-200 bg-white text-[#0a2558] hover:border-[#0a2558] shrink-0 cursor-pointer"
                  title="Listen to interviewer ask this question"
                >
                  {speakingTts === "question" ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              </div>
              {!customFollowUp && (
                <p className="text-xs text-slate-700">
                  <strong className="text-[#0a2558]">Coach Tip:</strong> {baseQuestion.tip}
                </p>
              )}
            </div>

            {/* Recorder Controls */}
            <div className="rounded border border-slate-200 bg-slate-50 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Voice Recorder
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-mono font-semibold ${
                    recording ? "text-rose-600" : "text-slate-500"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  {recording ? `REC ${formatTime(elapsedSec)}` : formatTime(elapsedSec)}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {!recording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded bg-rose-600 hover:bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    <Mic className="h-4 w-4" />
                    Record Answer
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
                  >
                    <Square className="h-4 w-4" />
                    Stop Recording
                  </button>
                )}

                <button
                  type="button"
                  disabled={!audioBlob || recording || evaluating}
                  onClick={() => submitEvaluation(false)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded bg-[#0a2558] hover:bg-[#061b40] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50 cursor-pointer"
                >
                  {evaluating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 text-[#38bdf8]" />
                  )}
                  Evaluate Recording
                </button>
              </div>

              {(recording || liveCaptions) && (
                <div className="rounded border border-slate-200 bg-white p-3">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                    Live Captions
                  </div>
                  <p className="text-xs text-slate-700 min-h-[24px]">
                    {liveCaptions || "Listening... speak clearly into your microphone."}
                  </p>
                </div>
              )}

              {audioUrl && <audio controls src={audioUrl} className="w-full h-9" />}

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500">No mic on this device?</span>
                <button
                  type="button"
                  disabled={evaluating}
                  onClick={() => submitEvaluation(true)}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0a2558] hover:border-[#0a2558] cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                  Use Sample Spoken Answer
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Past Attempts */}
          {state.interviewHistory.length > 0 && (
            <div className="rounded-md bg-white p-4 border border-slate-200 space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Recent Attempts
              </h3>
              <div className="space-y-1.5">
                {state.interviewHistory.slice(0, 4).map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setEvaluation(item)}
                    className="w-full text-left rounded border border-slate-200 hover:border-[#0a2558] bg-slate-50 px-3 py-2 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="text-xs font-medium text-slate-700 truncate">
                      {item.question}
                    </span>
                    <span className="text-xs font-bold text-[#0a2558] shrink-0">
                      {item.overallScore}/100
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Speech Evaluation Feedback */}
        <div className="xl:col-span-7 space-y-5">
          {modeNote && (
            <div className="rounded bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-800">
              {modeNote}
            </div>
          )}

          {!evaluation ? (
            <div className="rounded-md bg-white border border-slate-200 p-10 text-center flex flex-col items-center justify-center min-h-[420px]">
              <VoiceCoachSvg className="w-44 h-auto" />
              <h2 className="mt-3 text-base font-bold text-[#0a2558]">
                Ready for Your Mock Answer
              </h2>
              <p className="mt-1 text-sm text-slate-500 max-w-md">
                Click the speaker icon to hear the interviewer, record your spoken answer, or use
                the Sample Spoken Answer to preview full coaching feedback.
              </p>
            </div>
          ) : (
            <>
              {/* Score Banner + WPM & Tone */}
              <div className="rounded-md bg-white p-5 border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Overall Speaking Score
                    </span>
                    <div className="text-3xl font-extrabold text-[#0a2558]">
                      {evaluation.overallScore}/100
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {paceInfo && (
                        <span
                          className={`rounded border px-2.5 py-0.5 text-[11px] font-semibold ${paceInfo.cls}`}
                        >
                          {paceInfo.label}
                        </span>
                      )}
                      {evaluation.toneLabel && (
                        <span className="rounded border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#0a2558]">
                          Tone: {evaluation.toneLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(
                      [
                        ["Grammar", evaluation.scores.grammar],
                        ["Fluency", evaluation.scores.fluency],
                        ["Clarity", evaluation.scores.clarity],
                        ["Structure", evaluation.scores.structure],
                      ] as const
                    ).map(([label, val]) => (
                      <div
                        key={label}
                        className="rounded bg-slate-50 border border-slate-200 px-3 py-2 text-center"
                      >
                        <div className="text-base font-bold text-[#0a2558]">{val}</div>
                        <div className="text-[11px] text-slate-500">{label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* STAR Method Checklist */}
                {evaluation.starCheck && (
                  <div className="pt-3 border-t border-slate-100">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                      STAR Method Structure Check
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          ["Situation", evaluation.starCheck.situation],
                          ["Task", evaluation.starCheck.task],
                          ["Action", evaluation.starCheck.action],
                          ["Result", evaluation.starCheck.result],
                        ] as const
                      ).map(([label, ok]) => (
                        <div
                          key={label}
                          className={`flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-medium ${
                            ok
                              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                              : "bg-slate-50 border-slate-200 text-slate-500"
                          }`}
                        >
                          {ok ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          )}
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="rounded bg-slate-50 border border-slate-200 p-3.5">
                  <div className="text-xs font-semibold text-slate-500 mb-1">Transcript</div>
                  <p className="text-sm text-slate-800 italic">
                    &ldquo;{evaluation.transcript}&rdquo;
                  </p>
                </div>
              </div>

              {/* Filler Words & Improvements */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-md bg-white p-5 border border-slate-200 space-y-3">
                  <h3 className="text-sm font-bold text-[#0a2558]">Filler Words Detected</h3>
                  {evaluation.fillerWords.length === 0 ? (
                    <p className="text-xs text-emerald-700">
                      Great job &mdash; no noticeable filler words detected!
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {evaluation.fillerWords.map((f) => (
                        <span
                          key={f.word}
                          className="rounded bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-medium text-amber-800"
                        >
                          &ldquo;{f.word}&rdquo; &times; {f.count}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-md bg-white p-5 border border-slate-200 space-y-2">
                  <h3 className="text-sm font-bold text-[#0a2558]">Key Improvements</h3>
                  <ul className="space-y-1.5 text-xs text-slate-600 list-disc list-inside">
                    {evaluation.improvements.map((imp, i) => (
                      <li key={i}>{imp}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Grammar Fixes */}
              {evaluation.grammarFixes.length > 0 && (
                <div className="rounded-md bg-white p-5 border border-slate-200 space-y-3">
                  <h3 className="text-sm font-bold text-[#0a2558]">
                    Grammar &amp; Phrasing Polish
                  </h3>
                  {evaluation.grammarFixes.map((fix, i) => (
                    <div
                      key={i}
                      className="rounded bg-slate-50 border border-slate-200 p-3.5 space-y-1"
                    >
                      <p className="text-xs text-rose-600 line-through">{fix.spoken}</p>
                      <p className="text-sm font-medium text-emerald-800">{fix.corrected}</p>
                      <p className="text-xs text-slate-500">{fix.explanation}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Suggested Better Answer with TTS */}
              <div className="rounded-md bg-sky-50/70 border border-sky-200 p-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-[#0a2558]">
                    Suggested Interview-Ready Answer
                  </h3>
                  <button
                    type="button"
                    onClick={() => speakText(evaluation.suggestedBetterAnswer, "answer")}
                    className="inline-flex items-center gap-1.5 rounded bg-[#0a2558] hover:bg-[#061b40] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    {speakingTts === "answer" ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5" />
                        Stop Audio
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5 text-[#38bdf8]" />
                        Listen to Better Answer
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {evaluation.suggestedBetterAnswer}
                </p>
              </div>

              {/* AI Follow-Up Question */}
              {evaluation.followUpQuestion && (
                <div className="rounded-md bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <MessageSquare className="h-4 w-4 text-[#0a2558] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        AI Interviewer Follow-Up
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#0a2558] mt-0.5">
                        {evaluation.followUpQuestion}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handlePracticeFollowUp}
                    className="inline-flex items-center gap-1.5 rounded bg-[#0a2558] hover:bg-[#061b40] px-3.5 py-2 text-xs font-semibold text-white shrink-0 cursor-pointer"
                  >
                    Answer Follow-Up
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
