# Loomy — Client Demo Prototype Implementation Plan

## 1. Overview & Prototype Strategy
**Goal:** Build a working, client-ready interactive prototype of **Loomy** (Resume Analyzer + Coding Helper + English Interview Speaking Prep) **without** setting up Supabase, Firebase, or any external database.

**Current Workspace Baseline (`e:\loomy`):**
- **Framework:** Next.js `16.5.1` (App Router, `src/app/`)
- **UI Library:** React `19.3.1`, TypeScript `^5`
- **Styling:** Plain CSS (`globals.css`, `page.module.css`) — **Tailwind CSS is not installed yet**

**How We Skip Database & Auth Cleanly:**
- **Zero-Login Demo Profile:** Automatically sign the user in as a pre-configured demo student (*Alex Rivera — Software Engineering Intern*) with an instant "Reset Demo Data" button.
- **Browser Persistence (`localStorage`):** Store uploaded/analyzed resume results, coding session history, and interview feedback in `localStorage` so metrics update live on the Dashboard and survive page refreshes.
- **In-Memory File Processing:** Parse uploaded PDF resumes directly in memory inside Next.js API routes (no S3 or cloud storage bucket required).
- **Single AI Key:** Power all 3 AI features through Next.js Route Handlers (`/api/*`) using `@google/genai` and `GEMINI_API_KEY` in `.env.local` (with an optional mock-response fallback if no key is configured).

---

## 2. Step-by-Step Implementation Plan

### Phase 0: Install Tailwind CSS & Core Dependencies
1. **Install Tailwind CSS v4 (Next.js 16 compatible):**
   ```bash
   npm install -D tailwindcss @tailwindcss/postcss postcss
   ```
   - Create `postcss.config.mjs` with `@tailwindcss/postcss`.
   - Update `src/app/globals.css` to use `@import "tailwindcss";` and clean base styles (removing starter `page.module.css` boilerplate).
2. **Install Prototype Libraries:**
   ```bash
   npm install @google/genai lucide-react @monaco-editor/react pdf-parse zod
   npm install -D @types/pdf-parse
   ```
   - `@google/genai`: Official Gemini SDK for structured JSON analysis, coding hints, and speech evaluation.
   - `lucide-react`: Clean, consistent icons for the dashboard and workspaces.
   - `@monaco-editor/react`: VS Code-style editor for the Coding Helper.
   - `pdf-parse`: In-memory PDF text extraction for resumes.
   - `zod`: Runtime schema validation for AI JSON responses.
3. **Environment Setup:**
   - Create `.env.local` (gitignored) with `GEMINI_API_KEY=your_key_here`.
   - Create `.env.example` documenting required variables.

---

### Phase 1: Architecture, Types & Demo State Layer
Create a clean modular structure under `src/`:
- `src/types/loomy.ts`: TypeScript interfaces for `ResumeAnalysis`, `CodingProblem`, `CodingFeedback`, `InterviewQuestion`, `SpeechEvaluation`, and `DemoProgress`.
- `src/data/seed.ts`: Pre-seeded realistic demo data so the client can test every feature in 1 click:
  - 1 realistic sample resume (software engineering student) + 1 sample target Job Description.
  - 4 curated coding problems (Arrays, Strings, Sliding Window, Recursion) with starter code and test cases.
  - 6 interview questions (HR behavioral + technical) + dynamic resume-based question support.
- `src/lib/demo-store.ts`: `localStorage` helper hook/context (`useDemoStore`) that tracks:
  - Latest resume analysis & ATS score
  - Completed/attempted coding problems
  - Completed interview practice sessions & average speaking score
  - `resetDemoData()` function for clean client walkthroughs
- `src/lib/gemini.ts`: Shared Gemini client helper with structured JSON output support and graceful error handling.

---

### Phase 2: App Shell & Unified Readiness Dashboard (`/`)
1. **Navigation Layout (`src/components/AppShell.tsx`):**
   - Responsive sidebar (desktop) / top nav (mobile) with 4 routes:
     - `/` — **Dashboard** (Readiness Overview)
     - `/resume` — **Resume Analyzer**
     - `/coding` — **Coding Helper**
     - `/interview` — **English Interview Prep**
   - Top header showing the active demo student badge + **"Reset Demo"** button.
2. **Dashboard Page (`src/app/page.tsx`):**
   - **3 Readiness KPI Cards:** Resume ATS Score, Coding Problems Practiced, English Speaking Score.
   - **Quick-Launch Module Cards:** Direct CTAs to jump into any of the 3 tools.
   - **Smart Next-Step Banner:** Connects modules (e.g., *"Resume analyzed — practice 3 interview questions tailored to your projects"*).

---

### Phase 3: Module 1 — Resume Analyzer (`/resume`)
1. **API Route (`src/app/api/analyze-resume/route.ts`):**
   - Accepts `multipart/form-data` (PDF file) or raw pasted resume text + `jobDescription`.
   - Extracts text in memory using `pdf-parse` (validates file size & non-empty text).
   - Calls Gemini with a strict JSON schema validated via `zod`, returning:
     - `atsScore` (0–100)
     - `summary` (2-sentence recruiter impression)
     - `matchedKeywords` & `missingKeywords`
     - `bulletRewrites` (`original`, `improved`, `reason`)
     - `formattingTips`
     - `tailoredInterviewQuestions` (3 questions based on the student's actual resume!)
2. **UI (`src/app/resume/page.tsx`):**
   - Left panel: Drag-and-drop PDF upload, text paste toggle, Target JD textarea, and **"Load Sample Resume & JD"** button.
   - Right panel: Animated ATS score ring, keyword match pills, and interactive **"Before → After"** bullet rewrite cards with one-click copy.
   - Saves result to `localStorage` so the Dashboard and Interview module can immediately use it.

---

### Phase 4: Module 2 — Coding Helper (`/coding`)
1. **Code Execution Route (`src/app/api/run-code/route.ts`):**
   - Proxies code + language + stdin to the free **Piston API** (`https://emkc.org/api/v2/piston/execute`) so Python, JavaScript, Java, and C++ run safely in an external sandbox without server risk.
2. **AI Tutor Route (`src/app/api/coding-helper/route.ts`):**
   - Accepts `problem`, `language`, `code`, and `mode` (`"hint" | "debug" | "review"`).
   - Returns structured guidance:
     - **Hint Mode:** Next conceptual step without spoiling the full solution.
     - **Debug Mode:** Identifies bugs, failing edge cases, and off-by-one errors.
     - **Review Mode:** Big-O Time/Space complexity + clean-code improvements.
3. **UI (`src/app/coding/page.tsx`):**
   - Split-pane workspace:
     - Left: Problem selector, description, constraints, and sample test cases.
     - Right: **Monaco Editor** with language dropdown, **"Run Code"** button, stdout/stderr console, and the 3 AI Tutor mode buttons.

---

### Phase 5: Module 3 — English Speaking & Interview Prep (`/interview`)
1. **Browser Voice Capture:**
   - Use the browser's `MediaRecorder` API to record spoken answers (with a live recording timer and waveform/status indicator).
   - Use Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) where supported for live captions, while sending the recorded audio blob (or transcript) to the backend so it works reliably across browsers.
2. **Speech Evaluation Route (`src/app/api/evaluate-speech/route.ts`):**
   - Accepts the audio recording (base64/FormData) + question + optional transcript.
   - Uses Gemini multimodal audio understanding to evaluate:
     - **Transcript** (exact words spoken)
     - **Scores (0–100):** Grammar & Vocabulary, Fluency & Pacing, Clarity & Confidence, Structure (STAR method)
     - **Filler Words Detected** (e.g., *"um"*, *"like"*, *"basically"*) + count
     - **Grammar Fixes** (`spoken` → `corrected`)
     - **Suggested Better Answer** (natural, interview-ready phrasing)
3. **UI (`src/app/interview/page.tsx`):**
   - Question selector tabs: **HR Behavioral**, **Technical**, and **From Your Resume** (auto-populated from Phase 3!).
   - Record / Stop / Re-record controls + **"Use Sample Answer"** button (in case the client is testing on a PC without a mic).
   - Feedback panel with scores, filler-word highlights, and a **"Listen to Better Answer"** button powered by `window.speechSynthesis`.

---

### Phase 6: Demo Polish, Verification & Deployment
1. **UX Polish:**
   - Add loading skeletons/spinners during AI calls and clear, friendly error banners.
   - Ensure mobile/tablet responsiveness for client screen-sharing or live links.
2. **Verification:**
   - Run `npm run lint` and `npm run build` to confirm zero TypeScript or Next.js build errors.
   - Test all 3 modules end-to-end in the browser.
3. **Client Sharing (Deployment):**
   - Deploy to **Vercel** (connect repo + add `GEMINI_API_KEY` in Environment Variables).
   - *Note:* Hosting on HTTPS (like Vercel) is important because browsers block microphone access on non-HTTPS remote URLs (`localhost` works locally, HTTPS works everywhere).
