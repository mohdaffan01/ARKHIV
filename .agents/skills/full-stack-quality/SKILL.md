---
name: full-stack-quality
description: Review, design, or implement full-stack software for ARKHIV with consistent standards across MongoDB/Mongoose schemas, Express 5 Node.js backend, React 19 + Vite 8 frontend, REST/HTTP APIs, AI/RAG safety (Gemini + ChromaDB), security, Vitest/Supertest testing, performance, observability, documentation, and utility code.
---

# Full-Stack Quality (ARKHIV Edition)

Use this skill to keep **ARKHIV** simple, consistent, reusable, secure, observable, tested, and maintainable across MongoDB/Mongoose, Express 5 backend, React 19 frontend, REST APIs, AI/RAG services, document ingestion, and shared utilities.

## ARKHIV Stack Context

- **Frontend**: React 19, Vite 8, React Router DOM 7, Axios, Lucide React, Modular Vanilla CSS (`styles/themes/*` 4-theme system + component CSS)
- **Backend**: Node.js (ES Modules), Express 5, Mongoose 9, Multer 2, Nodemailer 10, `bcryptjs`, JWT
- **Database & Vector Store**: MongoDB (`users`, `documents`, `progress`, `flashcards`, `quizzes`) + ChromaDB (`knowledge_chunks`)
- **AI / RAG**: Google Gemini LLM, ChromaDB semantic search, Ollama (`nomic-embed-text`) with fallback embeddings
- **Testing**: Vitest + Supertest (`Backend/tests/`), Node test runner (`Frontend/tests/`)

## Operating Rules

1. Inspect the existing project conventions and `docs/` before recommending changes.
2. Prefer the smallest change that improves correctness, clarity, or maintainability.
3. Do not introduce a new framework, package, pattern, abstraction, or service unless it removes real complexity.
4. Preserve ARKHIV's stack (Express 5 + Mongoose 9 + React 19 + Vanilla CSS).
5. Separate facts from recommendations. Findings must include evidence: file path, line or symbol when available, and why it matters.
6. Treat security, data integrity, auth, ownership checks (`userId` / `uploadedBy`), and destructive cascade deletions as high-risk.
7. If the user asks for code, produce idiomatic ES-module/React code in the project's existing style and include focused validation (`npm test --prefix Backend`, `npm run build --prefix Frontend`).
8. Review/audit mode is read-only. Do not edit project code, schemas, configs, generated files, or docs unless the user explicitly asks for implementation or document generation.

## Output Formats

- **Human review or explanation**: Markdown.
- **Structured audit findings**: JSON using `references/quality-checklist.json` and `templates/review-findings.md`.
- **Architecture decisions**: Markdown ADR using `templates/adr.md`.
- **Implementation plans**: Markdown using `templates/implementation-plan.md`.
- **Project docs index / drift / CI gates**: `templates/project-docs-index.md`, `templates/drift-report.md`, `templates/ci-quality-gate.md`.

For multi-area audits, create per-area JSON files under `findings/` (only for areas audited) plus a concise `review.md`.

## Reference Routing

Read only the files needed for the task:

- **Database & Mongoose schemas, keys, indexes**: `references/database.md`
- **Backend structure, reuse, KISS, DRY, dead code**: `references/backend.md`
- **Frontend React structure, UI consistency, components**: `references/frontend.md`
- **REST/HTTP methods, status codes, payloads**: `references/http-api.md`
- **API compatibility & versioning**: `references/api-compatibility.md`
- **Security, JWT auth, secrets, validation, dependencies**: `references/security.md`
- **AI/LLM & RAG safety**: `references/ai-safety.md`
- **Document upload, parsing & export**: `references/data-import-export.md`
- **Email notifications (Nodemailer)**: `references/notifications.md`
- **Utilities & shared helpers**: `references/utilities.md`
- **Testing strategy (Vitest / Supertest)**: `references/testing.md`
- **Performance & scalability**: `references/performance.md`
- **Observability, logging & error handling**: `references/observability.md`
- **Delivery, env config & operational hygiene**: `references/delivery.md`
- **Developer experience & onboarding**: `references/developer-experience.md`
- **Accessibility**: `references/accessibility.md`
- **Privacy & user data**: `references/privacy.md`
- **Documentation quality & drift**: `references/documentation.md`
- **Project memory, health score & CI gates**: `references/project-context.md`
- **Machine-readable checklist & severity model**: `references/quality-checklist.json`

## Examples & Auditors

- **Node.js backend example**: `examples/backend-node-typescript.md`
- **React frontend example**: `examples/frontend-react.md`
- **HTTP API example**: `examples/http-api.md`
- **Language selection guide**: `examples/language-selection.md`
- **Area auditors**: `auditors/` (matches the active `references/` areas above, plus `auditors/_common.md`)

## Review Workflow

1. Classify the task (`database`, `backend`, `frontend`, `http-api`, `security`, `ai-safety`, `data-import-export`, `testing`, `performance`, `observability`, `documentation`, `delivery`, `utilities`, or cross-stack).
2. Load only the relevant `references/*.md`, `auditors/*.md`, and `references/quality-checklist.json`.
3. Inventory the targeted files (following `AGENTS.md` — never scan blindly).
4. Report evidence-backed findings grouped by severity, or implement minimal surgical fixes with verification.
