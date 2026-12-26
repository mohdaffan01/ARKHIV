# ARKHIV Exact-Line Code & Docs Map (`00_CODE_MAP.md`)

> **MANDATORY AGENT ENTRY POINT**: Read **this file FIRST** instead of reading full `.md`, `.css`, or scanning folders. Jump directly to the exact `StartLine–EndLine` listed below. When you move/add a major section, update its line range here.

---

## 1. Frontend UI → Component → CSS Lines → `UI_UX.md` Lines

| Area / UI Element | Route / Component(s) | Exact CSS File & Line Range | `UI_UX.md` Lines |
|---|---|---|---|
| **App Router & Shells** | `Frontend/src/App.jsx`, `Frontend/src/layouts/AppLayout.jsx`, `AuthLayout.jsx` | `Frontend/src/styles/index.css` | `L52–L70` |
| **4-Theme Tokens** | `Frontend/src/context/ThemeContext.jsx` | `styles/themes/{primary-dark,primary-light,reference-dark,reference-light}.css` *(strict theme isolation)* | `L5–L22` |
| **Splash / Preloader** | `Frontend/index.html`, `components/common/AppSplashScreen.jsx` | `Frontend/src/styles/splash.css` | `L20–L24` |
| **Brand Logo** | `components/common/Logo.jsx` | `Frontend/src/styles/index.css` | `L45–L51` |
| **Public Landing Page** | `pages/LandingPage.jsx` | `landing.css`: Navbar `L25–231`, Hero `L232–416`, Mockup `L417–714`, Sections `L715–1022`, CTA `L1023–1115`, Footer `L1116–1206`, Responsive `L1207+` | `L25–L44` |
| **Auth Pages (Login/Signup/Reset)** | `pages/{Login,Signup,Register,ForgotPassword,ResetPassword}.jsx`, `components/auth/{LoginForm,SignupForm,GoogleAuthButton,ProtectedRoute}.jsx` | `auth.css`: Layout `L1–44`, Form `L45–155`, Button `L156–184`, Footer `L185–219`, Google `L220–287`, Divider `L288+` | `L152–L157`, `L250–L260` |
| **Sidebar & Mini-Rail** | `layouts/SidebarLayout.jsx`, `components/sidebar/{SidebarNav,SidebarDocsTree,SidebarFooter}.jsx` *(re-exported by `components/dashboard/Sidebar.jsx`)* | `dashboard.css`: Sidebar/Resizer `L11–185`, Quiz/Flashcard Grid `L186–435`, Docs Tree `L455–761`, Footer `L762–888` | `L73–L103` |
| **User Profile Flyout** | `components/dashboard/UserProfileFlyout.jsx` | `dashboard.css`: Flyout `L889–1435` (Header `L939`, Stats `L1091`, Actions `L1146`, Forms `L1290`, Mobile `L1406`) | `L99–L103` |
| **Account & Profile Modal** | `pages/Profile.jsx`, `components/dashboard/UserProfileFlyout.jsx`, `components/profile/{ProfileOverviewTab,EditProfileTab,SecurityPasswordTab,ApiKeysTab,ThemeTab}.jsx` | `dashboard-view.css`: Profile Modal `L3053–3450` (API Keys `L3289–3450`) | `L99–L103` |
| **Chat Workspace & Stream** | `pages/Chat.jsx`, `components/dashboard/ChatWindow.jsx` | `dashboard.css`: Main `L1436–1480`, Scope Bar `L1481–1750`, Welcome `L1751–1827`, Stream/MD `L1828–2025` | `L104–L111` |
| **Chat Input & Subject Picker** | `components/dashboard/ChatInput.jsx`, `utils/voice.js` | `dashboard.css`: Input Pill `L2026–2110`, Badge `L2111–2157`, Popover `L2158–2314`, Actions `L2315–2385`, Mobile `L2386+` | `L112–L130` |
| **Dashboard Overview & Skeleton** | `pages/Dashboard.jsx`, `hooks/useDashboardData.js`, `components/dashboard/{DashboardOverview,DashboardSkeleton,QuickActionsBar}.jsx` | `dashboard-view.css`: Base `L1–59`, Shimmer `L60–151`, Section Framework `L152–195`, Responsive `L2770–2824` | `L158–L173` |
| **Overview KPI Stats Cards** | `components/dashboard/OverviewStats.jsx` | `dashboard-view.css`: `L196–368` | `L160–L165` |
| **Subject Cards Grid** | `components/dashboard/SubjectCard.jsx` | `dashboard-view.css`: Cards `L369–544`, Topic Drawer `L545–920` | `L174–L183` |
| **Learning Progress Cards** *(blue)* | `components/dashboard/LearningProgressSection.jsx` | `dashboard-view.css`: Hero & Subject-Wise Cards `L921–1114`, Subject Bars & Light Theme `L1115–1253` | `L166–L168` |
| **Recent Activity & Uploaded Docs** | `components/dashboard/{RecentActivitySection,UploadedDocsCard}.jsx` | `dashboard-view.css`: `L1247–1642` | `L174–L178` |
| **Create Subject Modal** | `components/dashboard/CreateSubjectModal.jsx` | `dashboard-view.css`: `L1643–1770` | `L220–L226` |
| **Subject Detail Modal & Vault Color** | `components/dashboard/SubjectDetailModal.jsx`, `utils/vaultColor.js` | `dashboard-view.css`: Modal `L1771–2761` (Sidebar `L1812`, Main `L1995`, Topics `L2275`, Forms `L2456`), Vault Color `L3373–3506` | `L189–L219` |
| **Delete Subject Confirm Modal** | `components/dashboard/SubjectDetailModal.jsx`, `DeleteConfirmModal.jsx` | `dashboard-view.css`: `L2818–3025`; `dashboard.css`: `L3211+` | `L199–L207` |
| **Upload Content Modal** | `components/dashboard/UploadModal.jsx` | `dashboard.css`: `L2470–2919` (Dropzone `L2571`, Fields `L2674`, Footer `L2799`, Alerts `L2849`) | `L131–L142` |
| **Document Viewer Modal** | `components/dashboard/DocumentViewerModal.jsx` | `dashboard.css`: `L2920–3210` (Split `L2989`, Meta `L3050`, Status `L3108`, Actions `L3142`) | `L143–L151` |
| **Notes & PDF Vault** | `pages/Notes.jsx`, `components/dashboard/NotesView.jsx` | `notes.css`: Header `L41–110`, Stats `L111–183`, Search `L184–227`, Pills `L228–268`, Grid `L269–469`, Empty `L470–511` | `L261–L268` |
| **Flashcards Revision Deck** | `pages/Flashcards.jsx`, `components/dashboard/FlashcardsView.jsx` | `flashcards.css`: Header/Controls `L1–366`, 3D Card `L367–715`, Study Nav `L716–1013`, Empty/End `L1014+` | `L222–L237` |
| **AI Quiz Hub & Player** | `pages/Quiz.jsx`, `components/dashboard/QuizView.jsx` | `quiz.css`: Hub/Stats/Grid `L1–437`, Player `L438–657`, Footer/Results `L658–771`, Empty/Modals `L772+` | `L58`, `PROJECT_STATUS L137` |
| **404 & Backend Offline** | `pages/NotFound.jsx` | `not-found.css`: Watermark/Cols `L21–150`, Actions `L151–280`, Responsive `L281+` | `L238–L249` |

---

## 2. Frontend API Clients (`Frontend/src/api/`)

| Client File | Talks To Backend Prefix |
|---|---|
| `authApi.js` | `/api/auth`, `/api/users` (+ exports `API_STATIC_BASE`) |
| `documentApi.js` | `/api/documents` |
| `knowledgeApi.js` | `/api/knowledge` |
| `progressApi.js` | `/api/progress` |
| `flashcardApi.js` | `/api/flashcards` |
| `quizApi.js` | `/api/quizzes` |

---

## 3. Backend Module → Route → Controller → Model → Repo → Service → Docs Lines

| Feature / Domain | Route (`Backend/src/routes/`) | Controller (`controllers/`) | Model (`models/`) | Repo (`repositories/`) | Service(s) (`services/`) | `API_REFERENCE.md` | `DATABASE_SCHEMA.md` |
|---|---|---|---|---|---|---|---|
| **Entry & App Setup** | `src/app.js`, `src/index.js` | — | — | `base.repository.js`, `index.js` | `config/db.js` | `L3–L45` | `L3–L21` |
| **Auth & User Profile** | `user.routes.js` | `user.Controller.js` | `user.model.js` | `user.repository.js` | `utils/{generateToken,sendEmail,apiKeyCrypto}.js` | `L46–L238` | `L22–L51` |
| **Documents (Upload/List/Stats/Del)** | `document.routes.js` | `document.controller.js` | `document.model.js` | `document.repository.js` | `documentProcessor.js`, `officeExtractor.js` | `L239–L298` | `L52–L77` |
| **Knowledge / RAG / Chat** | `knowledge.routes.js` | `knowledge.controller.js` | — *(ChromaDB)* | — | `aiProvider.service.js`, `chromaService.js`, `embeddingService.js`, `textCleaner.js`, `textChunker.js`, `officeExtractor.js` | `L299–L363` | `L193–L225` |
| **Progress & Curriculum** | `progress.routes.js` | `progress.controller.js` | `progress.model.js` | `progress.repository.js` | `headingExtractor.service.js`, `topicExtractor.service.js` | `L364–L458` | `L78–L130` |
| **Flashcards** | `flashcard.routes.js` | `flashcard.controller.js` | `flashcard.model.js` | `flashcard.repository.js` | — | `L459–L528` | `L131–L160` |
| **Quizzes** | `quiz.routes.js` | `quiz.controller.js` | `quiz.model.js` | `quiz.repository.js` | — | `L529–L588` | `L161–L192` |
| **Middlewares** | — | — | — | — | `middleware/{authMiddleware,errorMiddleware,uploadMiddleware}.js` | `L3–L30` | `L226–L245` |

---

## 4. `PROJECT_STATUS.md` Section Jump Table

| Section | Lines |
|---|---|
| Executive Summary & Phase | `L1–L29` |
| 3.1 Auth & User Mgmt | `L32–L46` |
| 3.2 Document Mgmt | `L47–L57` |
| 3.3 UI / UX & Navigation | `L58–L100` |
| 3.4 AI & RAG Engine | `L101–L113` |
| 3.5 Learning Dashboard | `L114–L127` |
| 3.6 Flashcards | `L128–L136` |
| 3.7 Quizzes | `L137–L144` |
| 3.8 Testing Suite | `L145–L154` |
| 4. Component/API/DB Status | `L155–L235` |
| 5. Known Issues & 6. Next Steps | `L236–L245` |

---

## 5. How to Use This Map (Fast Minimal Reads)
1. **UI tweak** (e.g., *"change Learning Progress card color"*): Find the row in Section 1 → read **only** `dashboard-view.css` `L863–L1042` and (if needed) `LearningProgressSection.jsx`. Skip the rest of `UI_UX.md` & `PROJECT_STATUS.md`.
2. **Backend/API tweak** (e.g., *"fix flashcard generation"*): Find the row in Section 3 → read **only** `flashcard.routes.js`, `flashcard.controller.js`, and `API_REFERENCE.md` `L432–L501`.
3. **Update docs in place**: When updating `PROJECT_STATUS.md`, `UI_UX.md`, `API_REFERENCE.md`, or `DATABASE_SCHEMA.md`, read/edit **only** the mapped section range.
4. **Keep ranges honest**: If you insert/delete 10+ lines above a mapped CSS/doc anchor, refresh that file's line numbers in this table.

---

## 6. Runtime Flows Quick Reference (*"Project mein kya ho raha hai?"*)

| Flow | Exact Step-by-Step Pipeline | AI Used? | Key File(s) |
|---|---|---|---|
| **PDF Upload → Topic Extraction** | `pdf-parse` extracts full text → `headingExtractor.service.js` scans **100% of document** locally (`0` tokens), filters noise/MCQs, samples evenly across pages if needed → compact **`≤ 5,500` char** outline sent to **Gemini** → `{ name, subtopics }` JSON saved in `Progress` *(regex fallback if Gemini unavailable)* | **Yes (Gemini)** on compact `≤ 5.5k` char heading outline | `document.controller.js`, `headingExtractor.service.js`, `topicExtractor.service.js` |
| **RAG Chunking & Vector Indexing** | `pdf-parse` / `officeExtractor.js` → `cleanText()` → `chunkText(800 chars, 100 overlap)` → `Ollama nomic-embed-text` embeds **1 chunk at a time** into `768`-dim vector *(zero-vector fallback if offline)* → stored in **ChromaDB** (`knowledge_chunks`) | **Local Ollama only** *(NO Gemini)* | `documentProcessor.js`, `textCleaner.js`, `textChunker.js`, `embeddingService.js`, `chromaService.js` |
| **RAG Chat Q&A** | User question → ChromaDB returns **top `8` relevant chunks** (`~6,400` chars max) → **Gemini** answers grounded in those 8 chunks *(Summary mode sends up to `80k` chars; offline fallback caps at `35k` chars)* | **Yes (Gemini)** | `knowledge.controller.js` |
| **BYOK Multi-Provider API Key** | User pastes key in `Profile → API Keys` (no dropdown) → auto-detects **Gemini**, **Groq**, **OpenRouter**, **Claude**, **DeepSeek**, **OpenAI**, or **Local Ollama** (`ollama` / `ollama:<model>` / loopback URL, SSRF-guarded) → encrypted **AES-256-GCM** (`select: false` in `users`) → `resolveUserAiConfig(userId)` + `generateWithProvider(...)` routes per request *(falls back to server `GEMINI_API_KEY`)* | — | `aiProvider.service.js`, `apiKeyCrypto.js`, `user.Controller.js`, `UserProfileFlyout.jsx` |
| **Flashcards & Quizzes** | Reads completed topics from `Progress` + reference text from uploaded docs → **Gemini** generates cards/MCQs *(heuristic fallback if unavailable)* | **Yes (Gemini)** | `flashcard.controller.js`, `quiz.controller.js` |
