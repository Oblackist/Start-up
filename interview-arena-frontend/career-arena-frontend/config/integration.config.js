/**
 * Career Arena — central integration config.
 * This is the ONLY place where cross-platform URLs and switches are set.
 * No component hardcodes the Exam Arena address.
 */
window.CAREER_ARENA_CONFIG = Object.freeze({
  examArena: {
    // Mövcud Exam Arena veb-saytı. Ünvan yalnız bu faylda saxlanılır.
    // Boş qoyulsa, menyu elementi izahedici dialoq göstərir.
    url: 'https://careerarena.dpdns.org/',
    openInNewTab: true,
    // Static in-app preview of how synced results will look (sample data, not live).
    previewPage: 'exam-arena-preview.html'
  },
  // Backend API. mode 'mock' = no network, pages use the browser store (assets/js/seed-data.js).
  // Set mode to 'live' once the endpoints in docs/API_CONTRACT.md exist.
  api: {
    mode: 'mock',                     // 'mock' | 'live'
    baseUrl: '/api',
    timeoutMs: 15000
  },
  hubUrl: '../index.html',            // Career Arena main hub
  interviewArenaUrl: 'dashboard.html', // Interview Arena entry
  auth: {
    mode: 'demo',                     // 'demo' | 'sso' — switch when backend auth exists
    handoffEndpoint: null             // future: POST endpoint returning a short-lived one-time handoff code
  },
  sync: {
    enabled: false,                   // flip to true only when the sync API exists
    endpoint: null,                   // future: e.g. '/api/sync/exam-arena'
    schemaVersion: 1
  }
});
