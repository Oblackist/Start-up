# API müqaviləsi (frontend gözləntisi)

Baza: `config.api.baseUrl` (default `/api`). Format: JSON, `credentials: include` (cookie sessiya). Yollar `assets/js/api.js` → `ENDPOINTS`.

**Xəta formatı** (4xx/5xx): `{ "error": { "code": "INVALID_CREDENTIALS", "message": "…", "details": {} } }`
Frontend `err.code` ilə mesajı seçir (bax `pages/auth.js` → `MESSAGES`).

| Resurs | Metod və yol | Body / cavab (əsas sahələr) |
|---|---|---|
| Giriş | `POST /auth/login` | `{email,password}` → 204/200, sessiya cookie |
| Qeydiyyat | `POST /auth/register` | `{name,email,password,consent:true}` |
| Çıxış | `POST /auth/logout` | — |
| Şifrə bərpası | `POST /auth/forgot-password` | `{email}` — həmişə 200 (e-poçtun varlığını açma) |
| | `POST /auth/reset-password` | `{token,password}` |
| Profil | `GET /me`, `PATCH /me` | `{id,name,email,headline,targetRole,location,experience,careerReadiness}` |
| CV | `GET /cv`, `POST /cv` (multipart `file`, PDF/DOCX ≤10 MB) | `{fileName,score,atsScore,analyzedAt,confirmedSkills[],missingSkills[]}` |
| Uyğunluq | `GET /matching/vacancies` | `{targetField,selectedVacancy,matches:{id:score}}` |
| Plan | `GET /roadmap`, `PUT /roadmap/tasks/:id` | `{completedCount,totalCount,completedKeys[],extraTasks[]}` |
| Danışıq | `GET/POST /speaking/sessions` | `{sessions,avgScore,lastScore,lastTranscript}` |
| Müsahibə | `GET/POST /interview/sessions` | `{completedCount,avgScore,lastScore}` + özünəinam sessiyaları |
| Kurslar | `GET /courses`, `PUT /courses/:id/status` | status: `planned|progress|completed` |
| Brendinq | `GET /branding`, `POST /branding/suggestions/:id/decision` | `{acceptedIds,rejectedIds,score,completion,dynamicSuggestions[]}` |
| Analitika | `GET /analytics/summary` | bütün modulların birləşmiş göstəriciləri |
| Bildirişlər | `GET /notifications`, `POST /notifications/:id/read`, `POST /notifications/read-all` | |
| Ayarlar | `GET/PATCH /settings`, `POST /settings/export`, `DELETE /settings/account` | |
| Exam Arena | `GET /sync/exam-arena/status`, `POST /sync/exam-arena/results`, `POST /handoff/exam-arena` | bax `CareerArenaIntegration.getSyncPayload()` |

Nümunə cavab formaları üçün `assets/js/seed-data.js`-ə bax: oradakı açarlar bu resurslarla bir-bir uyğundur.
Resurs məlumatı seed-dəki sahə adları ilə qaytarılarsa, səhifə JS-i dəyişdirilmədən işləyir.
