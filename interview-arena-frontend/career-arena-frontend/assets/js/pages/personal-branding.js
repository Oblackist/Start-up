/* Career Arena — personal-branding page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  function showToast(msg) { CareerArenaUI.toast(msg, 'success'); }

  // Dynamic CV Recommendations State
  const recommendations = [
    {
      id: 'rec-sql',
      source: 'Exam Arena',
      category: 'Texniki Bacarıq',
      title: 'SQL Analitika (82% Təsdiqli)',
      currentText: 'CV-də SQL bacarığı qeyd edilməyib.',
      suggestedText: 'Texniki bacarıqlara "SQL Data Analitikası (Exam Arena: 82%)" əlavə edilsin.',
      sectionKey: 'skills',
      badgeText: 'SQL Data Analitikası (82%)',
      status: 'pending',
      previewing: false
    },
    {
      id: 'rec-course',
      source: 'Kurs Kitabxanası',
      category: 'Sertifikat',
      title: 'Product Analytics Micro-Certification',
      currentText: 'Yalnız Scrum Foundation (2023) mövcuddur.',
      suggestedText: 'Sertifikatlar bölməsinə "Product Analytics (Coursera, 2026)" əlavə edilsin.',
      sectionKey: 'certs',
      badgeText: 'Product Analytics Micro-Certification (2026)',
      status: 'pending',
      previewing: false
    },
    {
      id: 'rec-project',
      source: 'İnkişaf Yol Xəritəsi',
      category: 'Layihə Nəticəsi',
      title: 'FinTech Ödəniş Analitikası Paneli',
      currentText: 'Yalnız mobil qeydiyyat axını qeyd edilib.',
      suggestedText: 'Layihələrə "FinTech Ödəniş Analitikası Paneli (+18% konversiya)" əlavə edilsin.',
      sectionKey: 'projects',
      badgeText: 'FinTech Ödəniş Analitikası Paneli (+18% konversiya)',
      status: 'pending',
      previewing: false
    },
    {
      id: 'rec-summary',
      source: 'CV Analizatoru',
      category: 'Peşəkar Xülasə',
      title: 'Ölçüləbilən KPI vurğusu',
      currentText: '3+ illik məhsul idarəetməsi təcrübəsi...',
      suggestedText: 'Xülasəyə "data-əsaslı qərarvermə və 88/100 Məhsul Strategiyası balı" əlavə edilsin.',
      sectionKey: 'summary',
      badgeText: 'Data-əsaslı məhsul strategiyası (Exam Arena: 88/100) və 3+ illik Agile komanda təcrübəsi.',
      status: 'pending',
      previewing: false
    }
  ];

  // Hydrate from CareerArenaStore
  (function hydratePersonalBranding() {
    const st = loadStore();
    if (st.user) {
      const nameEl = document.getElementById('profile-full-name');
      const roleEl = document.getElementById('profile-target-role');
      const readEl = document.getElementById('score-readiness');
      const readBarEl = document.getElementById('bar-readiness');
      if (nameEl && st.user.name) nameEl.textContent = st.user.name;
      if (roleEl && st.user.targetRole) roleEl.textContent = st.user.targetRole;
      if (readEl && st.user.careerReadiness) readEl.textContent = st.user.careerReadiness + '%';
      if (readBarEl && st.user.careerReadiness) readBarEl.style.width = st.user.careerReadiness + '%';
    }
    if (st.examArena) {
      const credEl = document.getElementById('score-credibility');
      const credBarEl = document.getElementById('bar-credibility');
      if (credEl) credEl.textContent = st.examArena.avgScore + '%';
      if (credBarEl) credBarEl.style.width = st.examArena.avgScore + '%';
    }
    const pb = st.personalBranding || { acceptedIds: [], rejectedIds: [], dynamicSuggestions: [] };
    (pb.dynamicSuggestions || []).forEach(function (dyn) {
      if (!recommendations.some(function (r) { return r.id === dyn.id; })) {
        recommendations.unshift({
          id: dyn.id,
          source: 'Ekosistem Sinxronizasiyası',
          category: 'Yeni Tövsiyə',
          title: dyn.title,
          currentText: 'Orijinal CV-də qeyd edilməyib.',
          suggestedText: dyn.detail,
          sectionKey: 'skills',
          badgeText: dyn.title,
          status: 'pending',
          previewing: false
        });
      }
    });
    recommendations.forEach(function (r) {
      if ((pb.acceptedIds || []).indexOf(r.id) !== -1) r.status = 'accepted';
      else if ((pb.rejectedIds || []).indexOf(r.id) !== -1) r.status = 'rejected';
    });
  })();

  const recListEl = document.getElementById('recommendations-list');
  const pendingBadgeEl = document.getElementById('pending-count-badge');
  const appliedBadgeEl = document.getElementById('applied-changes-badge');
  const dynamicCvBodyEl = document.getElementById('dynamic-cv-body');

  function updateScoresFromState() {
    const acceptedCount = recommendations.filter(function (r) { return r.status === 'accepted'; }).length;
    const completion = Math.min(100, 84 + acceptedCount * 3);
    const overall = Math.min(100, 80 + acceptedCount * 2);

    document.getElementById('profile-completion-pct').textContent = completion + '%';
    document.getElementById('profile-completion-bar').style.width = completion + '%';
    document.getElementById('score-completeness').textContent = completion + '%';
    document.getElementById('bar-completeness').style.width = completion + '%';
    document.getElementById('overall-brand-score').textContent = String(overall);

    const st = loadStore();
    st.personalBranding = st.personalBranding || {};
    st.personalBranding.acceptedIds = recommendations.filter(function (r) { return r.status === 'accepted'; }).map(function (r) { return r.id; });
    st.personalBranding.rejectedIds = recommendations.filter(function (r) { return r.status === 'rejected'; }).map(function (r) { return r.id; });
    st.personalBranding.completion = completion;
    st.personalBranding.score = overall;
    saveStore(st);
  }

  function renderRecommendations() {
    const pendingCount = recommendations.filter(function (r) { return r.status === 'pending'; }).length;
    const acceptedCount = recommendations.filter(function (r) { return r.status === 'accepted'; }).length;

    pendingBadgeEl.textContent = pendingCount + ' gözləyən';
    appliedBadgeEl.textContent = acceptedCount + ' təsdiqlənib';

    recListEl.innerHTML = '';
    recommendations.forEach(function (rec) {
      const card = document.createElement('div');
      const isAccepted = rec.status === 'accepted';
      const isRejected = rec.status === 'rejected';
      card.className = 'p-3.5 rounded-lg border transition-colors duration-state-change ' +
        (isAccepted ? 'bg-surface-subtle/60 border-forest-green/40' :
         isRejected ? 'bg-surface-page border-outline-subtle opacity-65' :
         rec.previewing ? 'bg-gold-container/25 border-gold-accent' : 'bg-surface-page border-outline-subtle');

      let statusPill = '';
      if (isAccepted) {
        statusPill = '<span class="px-2 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">Qəbul edildi</span>';
      } else if (isRejected) {
        statusPill = '<span class="px-2 py-0.5 rounded-full bg-surface border border-outline-subtle text-on-surface-muted font-label text-label-sm">Rədd edildi</span>';
      } else {
        statusPill = '<span class="px-2 py-0.5 rounded-full bg-surface border border-outline-subtle text-forest-green font-label text-label-sm">' + rec.source + '</span>';
      }

      let actionsHtml = '';
      if (rec.status === 'pending') {
        actionsHtml =
          '<div class="flex flex-wrap items-center gap-2 pt-1">' +
            '<button type="button" data-action="preview" data-id="' + rec.id + '" class="rec-action-btn px-3 py-1.5 rounded-sm bg-surface border border-outline-subtle text-on-surface hover:bg-surface-subtle font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">' +
              (rec.previewing ? 'Önizləmə aktiv' : 'Önizlə') +
            '</button>' +
            '<button type="button" data-action="accept" data-id="' + rec.id + '" class="rec-action-btn px-3 py-1.5 rounded-sm bg-forest-green hover:bg-forest-green-hover text-on-forest-green font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">Qəbul et</button>' +
            '<button type="button" data-action="reject" data-id="' + rec.id + '" class="rec-action-btn px-3 py-1.5 rounded-sm bg-surface border border-outline-subtle text-error hover:bg-error-container/40 font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">Rədd et</button>' +
          '</div>';
      } else {
        actionsHtml =
          '<div class="flex items-center justify-end pt-1">' +
            '<button type="button" data-action="reset" data-id="' + rec.id + '" class="rec-action-btn px-2.5 py-1 rounded-sm text-forest-green hover:bg-surface font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">Geri al</button>' +
          '</div>';
      }

      card.innerHTML =
        '<div class="flex items-center justify-between gap-2 mb-1.5">' +
          '<span class="font-label text-label-md text-on-surface">' + rec.title + '</span>' +
          statusPill +
        '</div>' +
        '<p class="font-body text-body-sm text-on-surface-muted line-through">' + rec.currentText + '</p>' +
        '<p class="font-body text-body-sm text-on-surface mt-1">' + rec.suggestedText + '</p>' +
        actionsHtml;

      recListEl.appendChild(card);
    });
  }

  function renderDynamicCv() {
    const activeRecs = recommendations.filter(function (r) {
      return r.status === 'accepted' || (r.status === 'pending' && r.previewing);
    });

    const summaryRec = activeRecs.find(function (r) { return r.sectionKey === 'summary'; });
    const skillRecs = activeRecs.filter(function (r) { return r.sectionKey === 'skills'; });
    const certRec = activeRecs.find(function (r) { return r.sectionKey === 'certs'; });
    const projectRec = activeRecs.find(function (r) { return r.sectionKey === 'projects'; });

    function highlightBadge(rec) {
      if (!rec) return '';
      return rec.status === 'accepted'
        ? '<span class="ml-1.5 px-1.5 py-0.5 rounded-sm bg-success-container text-on-success-container font-label text-label-sm">Təsdiqləndi</span>'
        : '<span class="ml-1.5 px-1.5 py-0.5 rounded-sm bg-gold-container text-on-gold-container font-label text-label-sm">Önizləmə</span>';
    }

    const extraSkillChips = skillRecs.map(function (sr) {
      return '<span class="px-2 py-0.5 rounded-sm bg-surface-subtle border border-forest-green/40 font-label text-body-sm text-forest-green">' + sr.badgeText + highlightBadge(sr) + '</span>';
    }).join('');

    dynamicCvBodyEl.innerHTML =
      '<div>' +
        '<p class="font-label text-label-sm text-on-surface-muted uppercase tracking-wide">Xülasə</p>' +
        '<p class="font-body text-body-sm text-on-surface mt-1">' +
          (summaryRec ? summaryRec.badgeText + highlightBadge(summaryRec) : '3+ illik məhsul idarəetməsi təcrübəsi, Agile komandalarla iş və müştəri araşdırmaları.') +
        '</p>' +
      '</div>' +
      '<div>' +
        '<p class="font-label text-label-sm text-on-surface-muted uppercase tracking-wide">Texniki Bacarıqlar</p>' +
        '<div class="flex flex-wrap gap-1.5 mt-1.5">' +
          '<span class="px-2 py-0.5 rounded-sm bg-surface-page border border-outline-subtle font-body text-body-sm text-on-surface">Jira &amp; Confluence</span>' +
          '<span class="px-2 py-0.5 rounded-sm bg-surface-page border border-outline-subtle font-body text-body-sm text-on-surface">Figma</span>' +
          '<span class="px-2 py-0.5 rounded-sm bg-surface-page border border-outline-subtle font-body text-body-sm text-on-surface">Excel Data Modeling</span>' +
          extraSkillChips +
        '</div>' +
      '</div>' +
      '<div>' +
        '<p class="font-label text-label-sm text-on-surface-muted uppercase tracking-wide">Sertifikatlar</p>' +
        '<p class="font-body text-body-sm text-on-surface mt-1">• Scrum Foundation Professional (2023)</p>' +
        (certRec ? '<p class="font-body text-body-sm text-forest-green mt-1">• ' + certRec.badgeText + highlightBadge(certRec) + '</p>' : '') +
      '</div>' +
      '<div>' +
        '<p class="font-label text-label-sm text-on-surface-muted uppercase tracking-wide">Layihə Nəticələri</p>' +
        '<p class="font-body text-body-sm text-on-surface mt-1">• Mobil tətbiq qeydiyyat axınının yenidən dizaynı.</p>' +
        (projectRec ? '<p class="font-body text-body-sm text-forest-green mt-1">• ' + projectRec.badgeText + highlightBadge(projectRec) + '</p>' : '') +
      '</div>';
  }

  recListEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.rec-action-btn');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const action = btn.getAttribute('data-action');
    const target = recommendations.find(function (r) { return r.id === id; });
    if (!target) return;

    if (action === 'preview') {
      target.previewing = !target.previewing;
    } else if (action === 'accept') {
      target.status = 'accepted';
      target.previewing = false;
      showToast('"' + target.title + '" yenilənmiş CV-yə əlavə edildi.');
    } else if (action === 'reject') {
      target.status = 'rejected';
      target.previewing = false;
      showToast('Təklif rədd edildi. Orijinal CV dəyişdirilmədi.');
    } else if (action === 'reset') {
      target.status = 'pending';
      target.previewing = false;
    }

    renderRecommendations();
    renderDynamicCv();
    updateScoresFromState();
  });

  renderRecommendations();
  renderDynamicCv();
  updateScoresFromState();

  // CV Comparison View Tabs
  const cvViewTabs = document.querySelectorAll('.cv-view-tab');
  const originalPanel = document.getElementById('original-cv-panel');
  const cvGrid = document.getElementById('cv-comparison-grid');

  cvViewTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const mode = tab.getAttribute('data-cv-view');
      cvViewTabs.forEach(function (t) {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        t.className = active
          ? 'cv-view-tab px-3 py-1.5 rounded-sm font-label text-label-sm bg-forest-green text-on-forest-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'cv-view-tab px-3 py-1.5 rounded-sm font-label text-label-sm text-on-surface-muted hover:text-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });

      if (mode === 'updated') {
        originalPanel.classList.add('hidden');
        cvGrid.classList.remove('md:grid-cols-2');
        cvGrid.classList.add('md:grid-cols-1');
      } else {
        originalPanel.classList.remove('hidden');
        cvGrid.classList.remove('md:grid-cols-1');
        cvGrid.classList.add('md:grid-cols-2');
      }
    });
  });

  // Profile Section Filter Pills
  const filterBtns = document.querySelectorAll('.section-filter-btn');
  const sectionCards = document.querySelectorAll('.profile-section-card');

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const group = btn.getAttribute('data-section-filter');
      filterBtns.forEach(function (b) {
        const active = b === btn;
        b.className = active
          ? 'section-filter-btn px-3 py-1.5 rounded-full bg-forest-green text-on-forest-green font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'section-filter-btn px-3 py-1.5 rounded-full bg-surface-page border border-outline-subtle text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });

      sectionCards.forEach(function (card) {
        if (group === 'all' || card.getAttribute('data-group') === group) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Section Quick Edit Feedback
  document.querySelectorAll('.edit-section-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const name = btn.getAttribute('data-edit-section');
      showToast(name + ' bölməsi redaktə rejiminə hazırdır.');
    });
  });

  // Edit Profile Modal
  const editModal = document.getElementById('edit-profile-modal');
  const openEditBtns = [
    document.getElementById('open-edit-profile-btn'),
    document.getElementById('edit-profile-btn-avatar')
  ];
  const closeEditBtns = [
    document.getElementById('close-edit-modal-btn'),
    document.getElementById('cancel-edit-modal-btn')
  ];

  openEditBtns.forEach(function (btn) {
    if (btn) btn.addEventListener('click', function () { editModal.classList.remove('hidden'); });
  });
  closeEditBtns.forEach(function (btn) {
    if (btn) btn.addEventListener('click', function () { editModal.classList.add('hidden'); });
  });

  const editForm = document.getElementById('edit-profile-form');
  if (editForm) {
    editForm.addEventListener('submit', function (e) {
      e.preventDefault();
      document.getElementById('profile-full-name').textContent = document.getElementById('input-full-name').value.trim() || ((CareerArenaStore.load().user || {}).name || '');
      document.getElementById('profile-headline').textContent = document.getElementById('input-headline').value.trim();
      document.getElementById('profile-target-role').textContent = document.getElementById('input-target-role').value.trim();
      document.getElementById('profile-location').textContent = document.getElementById('input-location').value.trim();
      editModal.classList.add('hidden');
      showToast('Profil məlumatları yeniləndi.');
    });
  }

  // PDF Preview Modal & Simulated Download
  const pdfModal = document.getElementById('cv-pdf-modal');
  const previewPdfBtn = document.getElementById('preview-cv-pdf-btn');
  const closePdfBtn = document.getElementById('close-pdf-modal-btn');
  const downloadPdfBtns = [
    document.getElementById('download-cv-pdf-btn'),
    document.getElementById('modal-download-pdf-btn')
  ];

  if (previewPdfBtn) {
    previewPdfBtn.addEventListener('click', function () {
      const sheet = document.getElementById('cv-pdf-preview-sheet');
      const fullName = document.getElementById('profile-full-name').textContent;
      const headline = document.getElementById('profile-headline').textContent;
      const location = document.getElementById('profile-location').textContent;
      sheet.innerHTML =
        '<div class="bg-surface border border-outline-subtle rounded-lg p-gutter-lg shadow-sm flex flex-col gap-4">' +
          '<div class="border-b border-outline-subtle pb-3">' +
            '<h4 class="font-headline text-headline-md text-on-surface">' + fullName + '</h4>' +
            '<p class="font-body text-body-md text-forest-green">' + headline + '</p>' +
            '<p class="font-body text-body-sm text-on-surface-muted mt-1">' + location + '</p>' +
          '</div>' +
          dynamicCvBodyEl.innerHTML +
        '</div>';
      pdfModal.classList.remove('hidden');
    });
  }
  if (closePdfBtn) {
    closePdfBtn.addEventListener('click', function () { pdfModal.classList.add('hidden'); });
  }
  downloadPdfBtns.forEach(function (btn) {
    if (btn) {
      btn.addEventListener('click', function () {
        showToast('Yenilənmiş CV (v1.4) PDF önizləməsi hazırdır.');
      });
    }
  });
})();
