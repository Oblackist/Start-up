/* Career Arena — recruiter-portal page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {

  function showToast(msg) { CareerArenaUI.toast(msg, 'success'); }

  // Demo Candidates Data
  const candidates = [
    {
      id: 'c-1',
      initials: 'AM',
      name: 'Aydan Məmmədova',
      role: 'Məhsul Meneceri',
      field: 'Məhsul İdarəetməsi',
      experience: '3-5 il',
      location: 'Bakı',
      matchScore: 91,
      consentGranted: true,
      stage: 'Qısa siyahı',
      education: 'ADA Universiteti — MBA (Rəqəmsal Strategiya)',
      skills: ['Product Strategy (88%)', 'SQL (82%)', 'Agile & Scrum', 'KPI Modelləşdirmə'],
      matchingSkills: ['Product Strategy', 'SQL Analitika', 'Agile'],
      missingSkills: ['B2B Enterprise Satış'],
      projects: 'FinTech Ödəniş Analitikası Paneli (+18% konversiya)',
      certificates: 'Product Analytics Micro-Certification (2026)',
      assessments: 'Exam Arena: Məhsul Strategiyası 88/100 • Video Müsahibə 82/100'
    },
    {
      id: 'c-2',
      initials: 'RK',
      name: 'Rəşad Kərimov',
      role: 'Data və Məhsul Analitiki',
      field: 'Data Analitikası',
      experience: '3-5 il',
      location: 'Bakı',
      matchScore: 86,
      consentGranted: true,
      stage: 'Müsahibə',
      education: 'BANM — Kompüter Mühəndisliyi',
      skills: ['SQL (92%)', 'Python & BI', 'A/B Test Dizaynı', 'Product Analytics'],
      matchingSkills: ['SQL Analitika', 'KPI Modelləşdirmə', 'A/B Test'],
      missingSkills: ['Yol Xəritəsi İdarəetməsi'],
      projects: 'Müştəri İtkisi Proqnozlaşdırma Modeli',
      certificates: 'Google Data Analytics Professional (2025)',
      assessments: 'Exam Arena: SQL 92/100 • Danışıq Mentoru B2+'
    },
    {
      id: 'c-3',
      initials: 'LN',
      name: 'Anonim Namizəd #402',
      role: 'Baş Məhsul Sahibi (Product Owner)',
      field: 'Məhsul İdarəetməsi',
      experience: '5+ il',
      location: 'Uzaqdan',
      matchScore: 84,
      consentGranted: false,
      stage: 'Baxılır',
      education: 'Məlumat yalnız razılıqdan sonra açılır',
      skills: ['Agile & Scrum (90%)', 'Stakeholder Mgmt', 'Product Discovery'],
      matchingSkills: ['Product Strategy', 'Agile'],
      missingSkills: ['SQL Analitika'],
      projects: 'Məlumat yalnız razılıqdan sonra açılır',
      certificates: 'PSPO I Sertifikatı (Təsdiqli)',
      assessments: 'Exam Arena: Orta bal 84/100'
    },
    {
      id: 'c-4',
      initials: 'ET',
      name: 'Elvin Tağıyev',
      role: 'Kiçik Məhsul Meneceri',
      field: 'Məhsul İdarəetməsi',
      experience: '3-5 il',
      location: 'Bakı',
      matchScore: 76,
      consentGranted: true,
      stage: 'Yeni',
      education: 'UNEC — İqtisadiyyat və İdarəetmə',
      skills: ['Jira & Confluence', 'UX Araşdırması', 'Excel Modelləşdirmə'],
      matchingSkills: ['Agile', 'UX Araşdırması'],
      missingSkills: ['SQL Analitika', 'A/B Test'],
      projects: 'E-ticarət Səbət Axını Optimizasiyası',
      certificates: 'Scrum Foundation (2024)',
      assessments: 'Exam Arena: Ümumi 75/100'
    }
  ];

  let stageFilter = 'all';
  const gridEl = document.getElementById('candidates-grid');
  const skillInput = document.getElementById('filter-skill');
  const fieldSelect = document.getElementById('filter-field');
  const expSelect = document.getElementById('filter-exp');
  const locSelect = document.getElementById('filter-loc');
  const globalSearch = document.getElementById('global-recruiter-search');

  function updatePipelineKpis() {
    const shortlisted = candidates.filter(function (c) { return c.stage === 'Qısa siyahı'; }).length;
    const interviews = candidates.filter(function (c) { return c.stage === 'Müsahibə'; }).length;
    document.getElementById('kpi-shortlisted').textContent = String(shortlisted);
    document.getElementById('kpi-interviews').textContent = String(interviews);
  }

  function renderCandidates() {
    const q = ((skillInput.value || '') + ' ' + (globalSearch.value || '')).trim().toLowerCase();
    const fField = fieldSelect.value;
    const fExp = expSelect.value;
    const fLoc = locSelect.value;

    const filtered = candidates.filter(function (c) {
      if (stageFilter !== 'all' && c.stage !== stageFilter) return false;
      if (fField !== 'all' && c.field !== fField) return false;
      if (fExp !== 'all' && c.experience !== fExp) return false;
      if (fLoc !== 'all' && c.location !== fLoc) return false;
      if (q) {
        const hay = (c.name + ' ' + c.role + ' ' + c.skills.join(' ')).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    gridEl.innerHTML = '';
    if (filtered.length === 0) {
      gridEl.innerHTML = '<div class="lg:col-span-2 p-8 rounded-lg bg-surface-page border border-outline-subtle text-center"><p class="font-body text-body-md text-on-surface-muted">Seçilmiş filtrlərə uyğun namizəd tapılmadı.</p></div>';
      return;
    }

    filtered.forEach(function (c) {
      const card = document.createElement('article');
      card.className = 'rounded-lg bg-surface-page border border-outline-subtle p-gutter-md flex flex-col justify-between gap-gutter-md';

      const consentBadge = c.consentGranted
        ? '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">verified_user</span>İcazə verilib</span>'
        : '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold-container text-on-gold-container font-label text-label-sm"><span class="material-symbols-outlined text-[14px]" aria-hidden="true">lock</span>Məhdud giriş</span>';

      const matchingHtml = c.matchingSkills.map(function (ms) {
        return '<span class="px-2 py-0.5 rounded-sm bg-surface-subtle text-forest-green font-label text-label-sm">✓ ' + ms + '</span>';
      }).join('');

      const missingHtml = c.missingSkills.map(function (ms) {
        return '<span class="px-2 py-0.5 rounded-sm bg-surface border border-outline-subtle text-on-surface-muted font-body text-body-sm">Boşluq: ' + ms + '</span>';
      }).join('');

      const stages = ['Yeni', 'Baxılır', 'Qısa siyahı', 'Müsahibə', 'Rədd edildi'];
      const stageOptions = stages.map(function (st) {
        return '<option value="' + st + '"' + (c.stage === st ? ' selected' : '') + '>' + st + '</option>';
      }).join('');

      card.innerHTML =
        '<div class="flex flex-col gap-3">' +
          '<div class="flex items-start justify-between gap-3">' +
            '<div class="flex items-center gap-3 min-w-0">' +
              '<div class="w-12 h-12 rounded-lg bg-forest-green text-on-forest-green flex items-center justify-center shrink-0 font-headline text-title-md">' + c.initials + '</div>' +
              '<div class="min-w-0">' +
                '<div class="flex flex-wrap items-center gap-2">' +
                  '<h3 class="font-title text-title-md text-on-surface">' + c.name + '</h3>' +
                  consentBadge +
                '</div>' +
                '<p class="font-body text-body-sm text-on-surface-muted">' + c.role + ' • ' + c.experience + ' • ' + c.location + '</p>' +
              '</div>' +
            '</div>' +
            '<span class="px-2.5 py-1 rounded-full bg-forest-green text-on-forest-green font-label text-label-sm tabular-nums shrink-0">' + c.matchScore + '% uyğun</span>' +
          '</div>' +

          '<div class="p-3 rounded-md bg-surface border border-outline-subtle flex flex-col gap-2">' +
            '<p class="font-label text-label-sm text-on-surface-muted">Şəffaf uyğunluq izahı:</p>' +
            '<div class="flex flex-wrap gap-1.5">' + matchingHtml + missingHtml + '</div>' +
          '</div>' +

          '<div class="text-body-sm font-body text-on-surface-muted flex flex-col gap-1">' +
            '<p><strong class="font-label text-on-surface">Qiymətləndirmə:</strong> ' + c.assessments + '</p>' +
            '<p><strong class="font-label text-on-surface">Sertifikat:</strong> ' + c.certificates + '</p>' +
          '</div>' +
        '</div>' +

        '<div class="pt-3 border-t border-outline-subtle flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex items-center gap-2">' +
            '<label class="font-label text-label-sm text-on-surface-muted" for="stage-' + c.id + '">Mərhələ:</label>' +
            '<select id="stage-' + c.id + '" data-cand-id="' + c.id + '" class="stage-select px-2.5 py-1 rounded bg-surface border border-outline-subtle font-label text-label-sm text-on-surface focus:outline-none focus:border-forest-green focus-visible:ring-2 focus-visible:ring-forest-green">' +
              stageOptions +
            '</select>' +
          '</div>' +
          '<button type="button" data-open-cand="' + c.id + '" class="open-cand-btn px-3.5 py-1.5 rounded bg-surface border border-outline-subtle text-forest-green hover:bg-surface-subtle font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">' +
            (c.consentGranted ? 'Profilə bax' : 'İcazə statusu') +
          '</button>' +
        '</div>';

      gridEl.appendChild(card);
    });
  }

  // Stage Select Change
  gridEl.addEventListener('change', function (e) {
    const sel = e.target.closest('.stage-select');
    if (!sel) return;
    const id = sel.getAttribute('data-cand-id');
    const c = candidates.find(function (x) { return x.id === id; });
    if (c) {
      c.stage = sel.value;
      updatePipelineKpis();
      showToast(c.name + ' mərhələsi "' + c.stage + '" olaraq yeniləndi.');
    }
  });

  // Open Candidate Profile Modal (Respecting Privacy & Consent)
  const candModal = document.getElementById('candidate-profile-modal');
  const candModalBody = document.getElementById('cand-modal-body');

  gridEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.open-cand-btn');
    if (!btn) return;
    const id = btn.getAttribute('data-open-cand');
    const c = candidates.find(function (x) { return x.id === id; });
    if (!c) return;

    if (!c.consentGranted) {
      candModalBody.innerHTML =
        '<div class="p-gutter-md rounded-lg bg-gold-container/40 border border-gold-accent flex items-start gap-3">' +
          '<span class="material-symbols-outlined text-[24px] text-gold-text shrink-0" aria-hidden="true">lock</span>' +
          '<div>' +
            '<p class="font-label text-label-lg text-on-surface">Şəxsi məlumatlar qorunur</p>' +
            '<p class="font-body text-body-sm text-on-surface-muted mt-1">' + c.name + ' hələ tam profil və CV girişinə icazə verməyib. Yalnız anonim bacarıq uyğunluğu (' + c.matchScore + '%) göstərilir.</p>' +
          '</div>' +
        '</div>' +
        '<div class="flex justify-end">' +
          '<button type="button" id="request-consent-btn" class="px-4 py-2 rounded bg-forest-green hover:bg-forest-green-hover text-on-forest-green font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">Giriş icazəsi sorğula</button>' +
        '</div>';
      candModal.classList.remove('hidden');
      document.getElementById('request-consent-btn').addEventListener('click', function () {
        candModal.classList.add('hidden');
        showToast('Namizəd üçün giriş sorğusu hazırlandı.');
      });
    } else {
      candModalBody.innerHTML =
        '<div class="flex items-center justify-between gap-3 pb-3 border-b border-outline-subtle">' +
          '<div>' +
            '<h4 class="font-headline text-headline-sm text-on-surface">' + c.name + '</h4>' +
            '<p class="font-body text-body-sm text-on-surface-muted">' + c.role + ' • ' + c.location + '</p>' +
          '</div>' +
          '<span class="px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Razılıq təsdiqlənib</span>' +
        '</div>' +
        '<div class="flex flex-col gap-3">' +
          '<div><p class="font-label text-label-sm text-on-surface-muted">Təhsil</p><p class="font-body text-body-md text-on-surface">' + c.education + '</p></div>' +
          '<div><p class="font-label text-label-sm text-on-surface-muted">Təsdiqlənmiş Bacarıqlar</p><p class="font-body text-body-md text-on-surface">' + c.skills.join(' • ') + '</p></div>' +
          '<div><p class="font-label text-label-sm text-on-surface-muted">Layihə Nailiyyəti</p><p class="font-body text-body-md text-on-surface">' + c.projects + '</p></div>' +
          '<div><p class="font-label text-label-sm text-on-surface-muted">Sertifikat</p><p class="font-body text-body-md text-on-surface">' + c.certificates + '</p></div>' +
          '<div><p class="font-label text-label-sm text-on-surface-muted">Qiymətləndirmə Nəticələri</p><p class="font-body text-body-md text-forest-green font-label">' + c.assessments + '</p></div>' +
        '</div>';
      candModal.classList.remove('hidden');
    }
  });

  document.getElementById('close-cand-modal-btn').addEventListener('click', function () {
    candModal.classList.add('hidden');
  });

  // Stage Filter Pills
  const stageBtns = document.querySelectorAll('.stage-filter-btn');
  stageBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      stageFilter = btn.getAttribute('data-stage-filter');
      stageBtns.forEach(function (b) {
        const active = b === btn;
        b.className = active
          ? 'stage-filter-btn px-3 py-1.5 rounded-full bg-forest-green text-on-forest-green font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'stage-filter-btn px-3 py-1.5 rounded-full bg-surface-page border border-outline-subtle text-on-surface-muted hover:text-on-surface font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });
      renderCandidates();
    });
  });

  [skillInput, fieldSelect, expSelect, locSelect, globalSearch].forEach(function (el) {
    if (el) {
      el.addEventListener('input', renderCandidates);
      el.addEventListener('change', renderCandidates);
    }
  });

  // Job Posting Form Submit
  document.getElementById('job-post-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const title = document.getElementById('job-title').value.trim();
    const kpiVac = document.getElementById('kpi-vacancies');
    kpiVac.textContent = String(parseInt(kpiVac.textContent, 10) + 1);
    showToast('"' + (title || 'Yeni vakansiya') + '" dərc edildi.');
    e.target.reset();
  });

  updatePipelineKpis();
  renderCandidates();
})();
