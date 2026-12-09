"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import { INITIAL_DEMO_STATE } from "@/data/seed";
import { DemoState, ResumeAnalysis, SpeechEvaluation } from "@/types/loomy";

const STORAGE_KEY = "loomy_demo_state_v1";

let cachedState: DemoState | null = null;
const listeners = new Set<() => void>();

function readStorage(): DemoState {
  if (cachedState) return cachedState;
  if (typeof window === "undefined") return INITIAL_DEMO_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoState>;
      cachedState = { ...INITIAL_DEMO_STATE, ...parsed };
      return cachedState;
    }
  } catch {
    // Ignore malformed localStorage
  }
  cachedState = INITIAL_DEMO_STATE;
  return cachedState;
}

function writeStorage(next: DemoState) {
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors in demo mode
    }
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedState = null;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

function getServerSnapshot(): DemoState {
  return INITIAL_DEMO_STATE;
}

interface DemoContextValue {
  state: DemoState;
  setResumeInputs: (resumeText: string, jobDescription: string) => void;
  saveResumeAnalysis: (analysis: ResumeAnalysis) => void;
  markProblemPracticed: (problemId: string) => void;
  incrementCodingHelp: () => void;
  addInterviewEvaluation: (evaluation: SpeechEvaluation) => void;
  resetDemo: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, readStorage, getServerSnapshot);

  const setResumeInputs = (resumeText: string, jobDescription: string) => {
    const prev = readStorage();
    writeStorage({ ...prev, resumeText, jobDescription });
  };

  const saveResumeAnalysis = (resumeAnalysis: ResumeAnalysis) => {
    const prev = readStorage();
    writeStorage({ ...prev, resumeAnalysis });
  };

  const markProblemPracticed = (problemId: string) => {
    const prev = readStorage();
    if (prev.solvedProblemIds.includes(problemId)) return;
    writeStorage({
      ...prev,
      solvedProblemIds: [...prev.solvedProblemIds, problemId],
    });
  };

  const incrementCodingHelp = () => {
    const prev = readStorage();
    writeStorage({ ...prev, codingNotesCount: prev.codingNotesCount + 1 });
  };

  const addInterviewEvaluation = (evaluation: SpeechEvaluation) => {
    const prev = readStorage();
    writeStorage({
      ...prev,
      interviewHistory: [evaluation, ...prev.interviewHistory].slice(0, 10),
    });
  };

  const resetDemo = () => {
    cachedState = INITIAL_DEMO_STATE;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
    listeners.forEach((l) => l());
  };

  return (
    <DemoContext.Provider
      value={{
        state,
        setResumeInputs,
        saveResumeAnalysis,
        markProblemPracticed,
        incrementCodingHelp,
        addInterviewEvaluation,
        resetDemo,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemoStore() {
  const ctx = useContext(DemoContext);
  if (!ctx) {
    throw new Error("useDemoStore must be used inside DemoProvider");
  }
  return ctx;
}
