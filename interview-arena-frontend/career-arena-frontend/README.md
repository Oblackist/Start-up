# Career Arena — Interview Arena (frontend)

Statik HTML + Tailwind (build olunmuş CSS) + sadə JS. Framework yoxdur, backend inteqrasiyası üçün hazırlanıb.

## İşə salmaq
```bash
python3 -m http.server 8080        # və ya hər hansı statik server
# brauzer: http://localhost:8080/index.html
```
`assets/css/tailwind.css` hazır build olunub, işə salmaq üçün npm lazım deyil.

## CSS-i dəyişmək (yalnız dizayn/sinif dəyişəndə)
```bash
npm install
npm run build:css      # və ya: npm run watch:css
```
Tailwind tokenləri `tailwind.config.js`-dədir (mənbə: `docs/DESIGN.md`). Tünd tema `assets/css/dark.css`
(`tools/make_dark.py` ilə yaradılır).

## Qovluq strukturu
```
index.html                 Career Arena hub
404.html                   Səhifə tapılmadı
pages/                     Bütün ekranlar (13 modul + login, register, forgot-password, privacy, terms)
assets/
  css/  tailwind.css (build) · shared.css · dark.css · pages/*.css (səhifəyə məxsus)
  js/   ui.js         ortaq UI: toast, tema, axtarış, drawer, bildiriş popover, istifadəçi bağlamaları
        store.js      yeganə yer: brauzer saxlanması (load/save)
        seed-data.js  NÜMUNƏ data (backend hazır olanda silinir)
        api.js        backend ilə yeganə qapı (CareerArenaApi)
        integration.js  Exam Arena keçidi / handoff / sync payload
        journey.js    "Növbəti addım" məntiqi
        soft-skills.js  Özünəinam və davranış məşqi
        pages/*.js    hər səhifənin öz məntiqi
config/integration.config.js   Bütün URL və rejim açarları (Exam Arena, api.mode, auth.mode, sync)
docs/                      ARCHITECTURE, API_CONTRACT, BACKEND_REQUIREMENTS, DESIGN, CHANGELOG
tests/smoke.test.py        Playwright smoke testləri (`npm test`)
```

## Backend üçün qısa yol
1. `docs/ARCHITECTURE.md` — kod necə qurulub, məlumat axını.
2. `docs/API_CONTRACT.md` — frontend-in gözlədiyi endpointlər və cavab formaları.
3. `config/integration.config.js`-də `api.mode: 'live'` və `api.baseUrl` təyin et.
4. `seed-data.js`-dəki hər açarı (`user`, `cv`, `roadmap`...) uyğun endpoint hazır olduqca sil, `store.js` içindəki `load()/save()` bədənini `CareerArenaApi` çağırışları ilə əvəz et.

**Exam Arena URL:** `examArena.url` yalnız `config/integration.config.js`-də təyin olunur.
