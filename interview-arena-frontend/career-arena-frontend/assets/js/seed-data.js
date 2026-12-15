/* Career Arena — SAMPLE DATA (seed).
 * ------------------------------------------------------------------
 * Everything here is placeholder content used until the backend exists.
 * Each top-level key maps to an API resource (see docs/BACKEND_REQUIREMENTS.md
 * and docs/API_CONTRACT.md). When a real endpoint is wired in
 * assets/js/api.js, delete the matching key from this file.
 * ------------------------------------------------------------------ */
(function () {
  'use strict';
  function defaultState() {
    return {
      user: { id: 'demo-user', name: 'Aydan Məmmədova', email: 'aydan.mammadova@example.az', headline: 'Məhsul Meneceri namizədi', targetRole: 'Baş Məhsul Meneceri', location: 'Bakı', experience: '4+ il', careerReadiness: 78 },
      cv: { fileName: 'Ad_Soyad_CV.pdf', score: 88, atsScore: 91, analyzedAt: '10 Dekabr 2026', confirmedSkills: ['Məhsul Strategiyası', 'Agile / Scrum', 'SQL', 'A/B Test', 'Figma'], missingSkills: ['Qabaqcıl Excel', 'Power BI', 'Unit Economics'] },
      careerMatching: { targetField: 'Fintex və Bankçılıq', selectedVacancy: 'azercell', matches: { azercell: 68, pasha: 86, birbank: 79 } },
      roadmap: { completedCount: 5, totalCount: 12, completedKeys: [], extraTasks: [] },
      speakingMentor: { sessions: 24, avgScore: 81, lastScore: 84, lastTranscript: 'Bu layihədə bir sıra vacib tapşırıqları yerinə yetirmişəm və nəticəni 18% yaxşılaşdırmışıq.' },
      videoInterview: { completedCount: 6, avgScore: 82, lastScore: 84 },
      examArena: { completedCount: 9, avgScore: 81, scores: { english: 86, excel: 74, sql: 72, pm: 88 } },
      courses: { statuses: { 'sql-analytics': 'progress', 'excel-modeling': 'planned', 'pm-strategy': 'completed', 'english-b2': 'completed', 'stakeholder-comm': 'progress', 'ab-testing': 'planned' }, addedToRoadmap: [] },
      personalBranding: { acceptedIds: [], rejectedIds: [], score: 80, completion: 84, dynamicSuggestions: [] },
      events: []
    };
    }
    window.CareerArenaSeed = { defaultState: defaultState };
  })();
