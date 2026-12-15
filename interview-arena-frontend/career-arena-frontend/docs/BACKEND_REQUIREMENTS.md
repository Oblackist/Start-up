# What the backend / platform team must build

Nothing below exists today. The frontend only simulates it with `localStorage`.
See `ARCHITECTURE.md` (where to plug in) and `API_CONTRACT.md` (endpoints and shapes). Login/register/forgot-password pages already exist and call `CareerArenaApi.auth.*`.

## 1. Auth & cross-platform session (Career Arena ↔ Exam Arena)
- `POST /api/auth/login`, `/logout`, `GET /api/me` — real accounts (currently hard-coded "Aydan Məmmədova").
- Handoff to Exam Arena: `POST /api/handoff/exam-arena` → short-lived, single-use code; Exam Arena exchanges it for its own session. Plug into `buildHandoffUrl()` in `assets/js/integration.js`. Needs a decision: shared IdP/OIDC vs. code exchange.
- Set `auth.mode='sso'` in `config/integration.config.js` once ready.

## 2. Exam Arena data sync
- Needs Exam Arena's API/webhook contract (unknown to us). Expected payload is sketched in `CareerArenaIntegration.getSyncPayload()` (schemaVersion 1).
- Endpoints: `GET /api/sync/exam-arena/status`, `POST /api/sync/exam-arena/results` (or webhook), conflict handling, retry/error states (UI sample states exist on the preview page).

## 3. Feature APIs
| Module | Needs |
|---|---|
| CV Analyzer | File upload (PDF/DOCX), parsing, AI scoring + ATS check, results storage |
| Career Matching | Vacancy data source, matching algorithm, skill-gap output |
| Roadmap | Persisted stages/tasks per user, unlock rules, link to courses/exams |
| Speaking Mentor | Audio capture, speech-to-text (Azerbaijani + English), language analysis, session history |
| AI Video Interview | Camera/mic capture, question generation by role, AI/LLM evaluation, recording storage + consent |
| Course Library | Course catalog, provider links, user progress |
| Personal Branding / Dynamic CV | Profile storage, LLM suggestions with accept/reject history, CV export |
| Analytics | Aggregation of all session/score events |
| Notifications | Event feed, read state, preferences (Settings) |
| Settings | Profile CRUD, avatar upload, locale/accessibility prefs, data export/delete (privacy) |
| Billing/plan | Not defined — UI plan card now says "Demo hesab" |
| Recruiter portal (future) | Employer accounts, vacancies, candidate consent/privacy model |

## 4. Infrastructure
Persistent DB, file storage, AI provider integration, rate limiting, logging, PDPA-style consent for CV/video/audio, production Tailwind build, CSP headers.

## 5. Added in v3
| Feature | Needs |
|---|---|
| Journey / next-step guidance | Server-side progress per user (today: `career_arena_journey_v1` in the browser). Rules for "next step" should move to the backend so web/mobile agree. |
| Behavioral & confidence track | Persist `softSkills.sessions`; optional AI/coach feedback on answers (today the user self-assesses); question bank management; consent + privacy for sensitive self-assessment data; referral path to professionals. |
| Theme preference | Store with user profile (today: `career_arena_theme` in the browser). |
| Placeholder content | Vacancies (names of companies/job boards), course catalog and ratings, notifications, analytics numbers are static sample content and must be replaced by real data sources before launch. |
