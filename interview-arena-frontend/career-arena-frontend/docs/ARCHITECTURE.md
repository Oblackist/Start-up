# Arxitektura (backend developer üçün)

## Prinsiplər
- **Hər səhifə = 1 HTML + 1 JS** (`pages/x.html` + `assets/js/pages/x.js`). HTML-də inline skript və stil yoxdur.
- **Ortaq davranış yalnız `ui.js`-dədir:** toast (`CareerArenaUI.toast`), tema, modul axtarışı (Ctrl/⌘ K), mobil sidebar, bildiriş popover-i, cari istifadəçi bağlamaları.
- **Saxlama yalnız `store.js`-dədir.** Səhifələr `CareerArenaStore.load()/save()` çağırır; `localStorage`-a birbaşa toxunmur.
- **Şəbəkə yalnız `api.js`-dədir** (`CareerArenaApi.<resurs>.<əməliyyat>()`). `fetch` başqa yerdə yazılmır.
- **Konfiqurasiya yalnız `config/integration.config.js`-dədir.**

## Skriptlərin yüklənmə sırası (hər səhifədə)
`integration.config.js → seed-data.js → store.js → api.js → ui.js → integration.js → pages/<səhifə>.js → journey.js` (video-interview-da sonda `soft-skills.js`).

## Məlumat axını (bu gün)
`seed-data.js` ilk ziyarətdə nümunə vəziyyəti yaradır → `store.js` onu `localStorage['career_arena_ecosystem_v1']`-də saxlayır → səhifə JS-i oxuyub DOM-u doldurur və dəyişiklikləri `save()` ilə yazır.

## Backend qoşulanda
| Addım | Harada |
|---|---|
| `api.mode='live'`, `baseUrl` | `config/integration.config.js` |
| Endpoint yolu dəyişir | `ENDPOINTS` cədvəli, `assets/js/api.js` |
| `load()/save()` serverdən oxusun/yazsın | `assets/js/store.js` |
| Nümunə datanı sil | `assets/js/seed-data.js` (açar-açar) |
| Giriş / çıxış / qeydiyyat | `pages/auth.js` artıq `CareerArenaApi.auth.*` çağırır |
| Cari istifadəçi | `GET /me` → `store.user` (ad, e-poçt, başlıq UI-da `data-user-*` atributları ilə bağlanır) |

## HTML bağlamaları (data atributları)
`data-user-name`, `data-user-first-name`, `data-user-initials`, `data-user-headline`, `data-user-avatar`, `data-user-name-input`, `data-user-email-input` — `ui.js` bunları `store.user`-dan doldurur.
`data-exam-arena-link` — Exam Arena keçidi (`integration.js` idarə edir). `data-nav="url"` — düymədən naviqasiya.

## Qeyd
- Sidebar/header markup-u hər səhifədə təkrarlanır (statik sayt). Server tərəfdə şablon (partial/layout) istifadə olunarsa, `<aside id="app-sidebar">` və `<header>` blokları bir yerə çıxarıla bilər; ID-lər dəyişməməlidir.
- 404 üçün `404.html` nisbi yollardan istifadə edir; sayt alt-yolda yerləşirsə server tərəfdə `error_page` ilə uyğunlaşdır.
- `privacy.html` və `terms.html` **layihə mətnidir**, yayımdan əvvəl hüquqşünas yoxlamalıdır.
