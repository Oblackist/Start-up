/* Career Arena — career-matching page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  // Stage switcher
  const stages = {
    goal: document.getElementById('stage-goal'),
    discovery: document.getElementById('stage-discovery'),
    matches: document.getElementById('stage-matches')
  };
  const stageTabs = document.querySelectorAll('.stage-tab');
  const stageTriggers = document.querySelectorAll('[data-stage-btn]');

  function switchStage(target) {
    Object.keys(stages).forEach(function (k) {
      const el = stages[k];
      if (!el) return;
      if (k === target) {
        el.classList.remove('hidden');
        el.classList.add('flex');
      } else {
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
    });
    stageTabs.forEach(function (tab) {
      const active = tab.getAttribute('data-stage-btn') === target;
      tab.setAttribute('aria-selected', String(active));
      if (active) {
        tab.classList.add('bg-forest-green', 'text-on-forest-green');
        tab.classList.remove('text-on-surface-muted', 'hover:text-on-surface', 'hover:bg-surface-subtle');
      } else {
        tab.classList.remove('bg-forest-green', 'text-on-forest-green');
        tab.classList.add('text-on-surface-muted', 'hover:text-on-surface', 'hover:bg-surface-subtle');
      }
    });
  }

  stageTriggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const target = btn.getAttribute('data-stage-btn');
      if (target) {
        switchStage(target);
        if (target === 'discovery') runDiscoveryAnimation();
      }
    });
  });

  // Multi-step Career Goal Form
  let goalStep = 1;
  const goalSubsteps = [
    document.getElementById('goal-substep-1'),
    document.getElementById('goal-substep-2'),
    document.getElementById('goal-substep-3')
  ];
  const goalBars = [
    document.getElementById('goal-bar-1'),
    document.getElementById('goal-bar-2'),
    document.getElementById('goal-bar-3')
  ];
  const goalPrevBtn = document.getElementById('goal-prev-btn');
  const goalNextBtn = document.getElementById('goal-next-btn');
  const goalNextLabel = document.getElementById('goal-next-label');
  const goalBadge = document.getElementById('goal-step-badge');
  const goalTitles = ['Addım 1 / 3 • İstiqamət', 'Addım 2 / 3 • Şərtlər', 'Addım 3 / 3 • Gözləntilər'];

  function renderGoalStep() {
    goalSubsteps.forEach(function (el, idx) {
      if (!el) return;
      if (idx + 1 === goalStep) {
        el.classList.remove('hidden');
        el.classList.add('flex');
      } else {
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
    });
    goalBars.forEach(function (bar, idx) {
      if (!bar) return;
      if (idx + 1 <= goalStep) {
        bar.classList.remove('bg-surface-muted');
        bar.classList.add('bg-forest-green');
      } else {
        bar.classList.add('bg-surface-muted');
        bar.classList.remove('bg-forest-green');
      }
    });
    if (goalBadge) goalBadge.textContent = goalTitles[goalStep - 1];
    if (goalPrevBtn) {
      if (goalStep === 1) goalPrevBtn.classList.add('hidden');
      else goalPrevBtn.classList.remove('hidden');
    }
    if (goalNextLabel) {
      goalNextLabel.textContent = goalStep === 3 ? 'AI ilə vakansiya tap' : 'Növbəti addım';
    }
  }

  if (goalPrevBtn) {
    goalPrevBtn.addEventListener('click', function () {
      if (goalStep > 1) {
        goalStep -= 1;
        renderGoalStep();
      }
    });
  }
  if (goalNextBtn) {
    goalNextBtn.addEventListener('click', function () {
      if (goalStep < 3) {
        goalStep += 1;
        renderGoalStep();
      } else {
        const st = loadStore();
        const roleEl = document.getElementById('target-role-input');
        const cityEl = document.getElementById('city-select');
        if (roleEl && roleEl.value.trim()) st.user.targetRole = roleEl.value.trim();
        if (cityEl) st.user.location = cityEl.value;
        st.events.unshift('Karyera Uyğunluğu → Hədəf yeniləndi: ' + st.user.targetRole);
        saveStore(st);
        switchStage('discovery');
        runDiscoveryAnimation();
      }
    });
  }

  // Choice chips & skill chips
  document.querySelectorAll('.choice-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      const group = chip.getAttribute('data-choice-group');
      document.querySelectorAll('[data-choice-group="' + group + '"]').forEach(function (sib) {
        sib.classList.remove('border-forest-green', 'bg-surface-subtle', 'text-forest-green');
        sib.classList.add('border-outline-subtle', 'bg-surface-page', 'text-on-surface');
      });
      chip.classList.remove('border-outline-subtle', 'bg-surface-page', 'text-on-surface');
      chip.classList.add('border-forest-green', 'bg-surface-subtle', 'text-forest-green');
    });
  });

  document.querySelectorAll('[data-skill-chip]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      const selected = chip.classList.contains('bg-forest-green');
      if (selected) {
        chip.classList.remove('bg-forest-green', 'text-on-forest-green');
        chip.classList.add('bg-surface-page', 'border', 'border-outline-subtle', 'text-on-surface');
      } else {
        chip.classList.add('bg-forest-green', 'text-on-forest-green');
        chip.classList.remove('bg-surface-page', 'border', 'border-outline-subtle', 'text-on-surface');
      }
    });
  });

  // AI Discovery animation
  let discoveryTimer = null;
  const dSteps = document.querySelectorAll('.discovery-step');
  const dBar = document.getElementById('discovery-bar');
  const dPct = document.getElementById('discovery-pct');
  const dStatus = document.getElementById('discovery-status');
  const replayDiscoveryBtn = document.getElementById('replay-discovery-btn');

  function renderDiscovery(idx) {
    const total = dSteps.length;
    const pct = Math.min(100, Math.round(((idx + 1) / total) * 100));
    if (dBar) dBar.style.width = pct + '%';
    if (dPct) dPct.textContent = pct + '%';
    if (dStatus) {
      dStatus.textContent = idx >= total ? 'Uyğun vakansiyalar hazırdır!' : (idx + 1) + ' / ' + total + ' mərhələ icra olunur...';
    }
    dSteps.forEach(function (row, i) {
      const icon = row.querySelector('.d-icon');
      const badge = row.querySelector('.d-badge');
      row.className = 'discovery-step p-3.5 rounded-md border flex items-center justify-between gap-gutter-md';
      if (i < idx || idx >= total) {
        row.classList.add('bg-surface-subtle/60', 'border-outline-subtle');
        if (icon) { icon.textContent = 'check_circle'; icon.className = 'd-icon material-symbols-outlined text-[20px] text-forest-green'; icon.style.fontVariationSettings = "'FILL' 1"; }
        if (badge) { badge.textContent = 'Tamamlandı'; badge.className = 'd-badge font-label text-label-sm px-2.5 py-1 rounded-full bg-success-container text-on-success-container'; }
      } else if (i === idx) {
        row.classList.add('bg-gold-container/50', 'border-gold-accent/40');
        if (icon) { icon.textContent = 'autorenew'; icon.className = 'd-icon material-symbols-outlined text-[20px] text-gold-text'; icon.style.fontVariationSettings = ''; }
        if (badge) { badge.textContent = 'Hesablanır'; badge.className = 'd-badge font-label text-label-sm px-2.5 py-1 rounded-full bg-gold-container text-on-gold-container'; }
      } else {
        row.classList.add('bg-surface-page', 'border-outline-subtle');
        if (icon) { icon.textContent = 'radio_button_unchecked'; icon.className = 'd-icon material-symbols-outlined text-[20px] text-on-surface-muted'; icon.style.fontVariationSettings = ''; }
        if (badge) { badge.textContent = 'Gözləyir'; badge.className = 'd-badge font-label text-label-sm px-2.5 py-1 rounded-full bg-surface-muted text-on-surface-muted'; }
      }
    });
  }

  function runDiscoveryAnimation() {
    if (discoveryTimer) clearInterval(discoveryTimer);
    let step = 0;
    renderDiscovery(step);
    discoveryTimer = setInterval(function () {
      step += 1;
      renderDiscovery(step);
      if (step >= dSteps.length) clearInterval(discoveryTimer);
    }, 600);
  }

  if (replayDiscoveryBtn) replayDiscoveryBtn.addEventListener('click', runDiscoveryAnimation);

  // Compute dynamic match boost from centralized Exam Arena & Roadmap state
  const stInit = loadStore();
  const sqlBonus = Math.max(0, Math.round(((stInit.examArena && stInit.examArena.scores && stInit.examArena.scores.sql) ? stInit.examArena.scores.sql - 72 : 0) / 3));
  const roadmapBonus = Math.max(0, ((stInit.roadmap && stInit.roadmap.completedCount) ? stInit.roadmap.completedCount - 5 : 0) * 2);
  const azercellScore = Math.min(96, 68 + sqlBonus + roadmapBonus);
  const pashaScore = Math.min(98, 86 + roadmapBonus);
  const birbankScore = Math.min(96, 79 + sqlBonus);

  // Vacancy selection -> updates comparison summary
  const vacancyData = {
    azercell: {
      score: azercellScore + '%',
      headline: 'Bu vakansiyaya uyğunluğun ' + azercellScore + '%-dir.',
      reason: 'Azercell Rəqəmsal Həllər — Məhsul və Data Analitiki rolu üzrə məhsul strategiyası və SQL bilikləriniz (' + (stInit.examArena.scores.sql || 72) + '/100 Exam Arena) nəzərə alınaraq hesablanıb. Qabaqcıl Excel modelləşdirməsi və Power BI təcrübəsi balı daha da yüksəldə bilər.',
      rec: 'Bu vakansiyaya uyğunluğunu artırmaq üçün Excel, məlumatların təhlili və peşəkar ünsiyyət bacarıqlarını inkişaf etdirməyin tövsiyə olunur.'
    },
    pasha: {
      score: pashaScore + '%',
      headline: 'Bu vakansiyaya uyğunluğun ' + pashaScore + '%-dir.',
      reason: 'PASHA Bank Rəqəmsal — Baş Məhsul Meneceri rolu üzrə Fintex təcrübəniz və Agile liderliyiniz yüksək uyğunluq göstərir. Unit Economics üzrə əlavə təcrübə müsahibədə üstünlük verəcək.',
      rec: 'Bu vakansiyaya uyğunluğunu 95%-ə çatdırmaq üçün Unit Economics modelləşdirməsi və rəhbər səviyyəli müsahibə cavablarını məşq etməyin tövsiyə olunur.'
    },
    birbank: {
      score: birbankScore + '%',
      headline: 'Bu vakansiyaya uyğunluğun ' + birbankScore + '%-dir.',
      reason: 'Birbank (Kapital Bank) — Məhsul Sahibi rolu üzrə Scrum və A/B test bilikləriniz uyğundur. Bankçılıq KPI-ları üzrə praktik keyslər üzərində işləmək faydalı olacaq.',
      rec: 'Bu vakansiyaya uyğunluğunu artırmaq üçün bank məhsulları üzrə retention metrikaları və Excel hesabatlılığı bacarıqlarını gücləndirməyin tövsiyə olunur.'
    }
  };

  const vCards = document.querySelectorAll('.vacancy-card');
  const compScoreNum = document.getElementById('comp-score-num');
  const compHeadline = document.getElementById('comp-headline');
  const compReason = document.getElementById('comp-reason');
  const aiRecText = document.getElementById('ai-rec-text');

  if (compScoreNum) compScoreNum.textContent = vacancyData.azercell.score;
  if (compHeadline) compHeadline.textContent = vacancyData.azercell.headline;
  if (compReason) compReason.textContent = vacancyData.azercell.reason;

  vCards.forEach(function (card) {
    card.addEventListener('click', function () {
      const key = card.getAttribute('data-vacancy-card');
      const info = vacancyData[key];
      if (!info) return;

      vCards.forEach(function (c) {
        c.classList.remove('border-2', 'border-forest-green');
        c.classList.add('border', 'border-outline-subtle');
      });
      card.classList.remove('border', 'border-outline-subtle');
      card.classList.add('border-2', 'border-forest-green');

      if (compScoreNum) compScoreNum.textContent = info.score;
      if (compHeadline) compHeadline.textContent = info.headline;
      if (compReason) compReason.textContent = info.reason;
      if (aiRecText) aiRecText.textContent = info.rec;

      const st = loadStore();
      st.careerMatching.selectedVacancy = key;
      saveStore(st);
    });
  });
})();
