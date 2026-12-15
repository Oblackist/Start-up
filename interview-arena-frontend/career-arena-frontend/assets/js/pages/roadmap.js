/* Career Arena — roadmap page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  // Dismiss gentle performance alert
  const perfAlert = document.getElementById('performance-alert');
  const dismissAlertBtn = document.getElementById('dismiss-alert-btn');
  if (perfAlert && dismissAlertBtn) {
    dismissAlertBtn.addEventListener('click', function () {
      perfAlert.classList.add('hidden');
    });
  }

  // Focus next task CTA
  const focusNextBtn = document.getElementById('focus-next-task-btn');
  const currentFocusTask = document.getElementById('current-focus-task');
  if (focusNextBtn && currentFocusTask) {
    focusNextBtn.addEventListener('click', function () {
      selectStage('2');
      currentFocusTask.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // Roadmap 4-Stage Interactive Switcher
  const stageButtons = document.querySelectorAll('[data-roadmap-stage]');
  const stagePanels = {
    '1': document.getElementById('stage-panel-1'),
    '2': document.getElementById('stage-panel-2'),
    '3': document.getElementById('stage-panel-3'),
    '4': document.getElementById('stage-panel-4')
  };

  function selectStage(stageNum) {
    Object.keys(stagePanels).forEach(function (k) {
      const panel = stagePanels[k];
      if (!panel) return;
      if (k === stageNum) {
        panel.classList.remove('hidden');
        panel.classList.add('flex');
      } else {
        panel.classList.add('hidden');
        panel.classList.remove('flex');
      }
    });

    stageButtons.forEach(function (btn) {
      if (!btn.classList.contains('stage-card')) return;
      const active = btn.getAttribute('data-roadmap-stage') === stageNum;
      btn.setAttribute('aria-selected', String(active));
      if (active) {
        btn.classList.remove('border', 'border-outline-subtle');
        btn.classList.add('border-2', 'border-forest-green', 'shadow-[0_1px_2px_rgba(22,29,27,0.04),0_6px_20px_-4px_rgba(22,29,27,0.03)]');
      } else {
        btn.classList.remove('border-2', 'border-forest-green', 'shadow-[0_1px_2px_rgba(22,29,27,0.04),0_6px_20px_-4px_rgba(22,29,27,0.03)]');
        btn.classList.add('border', 'border-outline-subtle');
      }
    });
  }

  stageButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const stageNum = btn.getAttribute('data-roadmap-stage');
      if (stageNum) selectStage(stageNum);
    });
  });

  // Smart Progress System: Interactive Task Completion & Stage 03 Unlock + Ecosystem Sync

  const initState = loadStore();
  const savedKeys = (initState.roadmap && initState.roadmap.completedKeys) || [];
  const completedMap = {
    excel: savedKeys.indexOf('excel') !== -1,
    bi: savedKeys.indexOf('bi') !== -1
  };
  const completeBtns = document.querySelectorAll('[data-complete-task]');
  const stage2Badge = document.getElementById('stage2-badge');
  const stage2Count = document.getElementById('stage2-count');
  const stage2Bar = document.getElementById('stage2-bar');
  const stage3Badge = document.getElementById('stage3-badge');
  const stage3Count = document.getElementById('stage3-count');
  const stage3LockBanner = document.getElementById('stage3-lock-banner');
  const overviewProgressPct = document.getElementById('overview-progress-pct');
  const overviewProgressBar = document.getElementById('overview-progress-bar');
  const overviewTasksCount = document.getElementById('overview-tasks-count');
  const overviewReadinessPct = document.getElementById('overview-readiness-pct');
  const overviewNextStage = document.getElementById('overview-next-stage');
  const overviewNextStageSub = document.getElementById('overview-next-stage-sub');

  function applyTaskCompletedUI(key, btn) {
    const card = document.querySelector('[data-interactive-task="' + key + '"]');
    if (card) {
      card.classList.remove('border-2', 'border-forest-green');
      card.classList.add('border', 'border-outline-subtle');
      const status = card.querySelector('[data-task-status]');
      const hint = card.querySelector('[data-task-hint]');
      if (status) {
        status.innerHTML = '<span class="material-symbols-outlined text-[14px]" style="font-variation-settings: \'FILL\' 1;" aria-hidden="true">check_circle</span><span>Tamamlandı</span>';
        status.className = 'font-label text-label-sm px-2.5 py-1 rounded-full bg-success-container text-on-success-container inline-flex items-center gap-1';
      }
      if (hint) {
        hint.textContent = 'Tamamlandı • Mərkəzi Profil və Analitika yeniləndi';
        hint.className = 'font-label text-label-sm text-forest-green';
      }
    }
    if (btn) {
      btn.className = 'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-surface-subtle text-forest-green font-label text-label-md transition-colors duration-state-change';
      btn.innerHTML = '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">check</span><span>Tamamlandı</span>';
    }
  }

  function updateSmartProgress() {
    const extraDone = (completedMap.excel ? 1 : 0) + (completedMap.bi ? 1 : 0);
    const s2Done = 2 + extraDone;
    const totalDone = 5 + extraDone;
    const totalPct = Math.round((totalDone / 12) * 100);
    const s2Pct = Math.round((s2Done / 4) * 100);
    const newReadiness = 74 + extraDone * 4;

    if (stage2Count) stage2Count.textContent = s2Done + ' / 4 tapşırıq tamamlanıb';
    if (stage2Bar) stage2Bar.style.width = s2Pct + '%';
    if (overviewProgressPct) overviewProgressPct.textContent = totalPct + '%';
    if (overviewProgressBar) overviewProgressBar.style.width = totalPct + '%';
    if (overviewTasksCount) overviewTasksCount.textContent = totalDone + ' / 12';
    if (overviewReadinessPct) overviewReadinessPct.textContent = newReadiness + '%';

    const st = loadStore();
    st.roadmap = st.roadmap || {};
    st.roadmap.completedCount = totalDone;
    st.roadmap.totalCount = 12;
    st.roadmap.completedKeys = Object.keys(completedMap).filter(function (k) { return completedMap[k]; });
    st.user = st.user || {};
    st.user.careerReadiness = Math.max(st.user.careerReadiness || 78, newReadiness);
    saveStore(st);

    if (s2Done === 4) {
      if (stage2Badge) {
        stage2Badge.textContent = 'Tamamlandı';
        stage2Badge.className = 'font-label text-label-sm px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container';
      }
      if (stage3Badge) {
        stage3Badge.innerHTML = '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">auto_awesome</span><span>Yeni açıldı</span>';
        stage3Badge.className = 'font-label text-label-sm px-2.5 py-0.5 rounded-full bg-gold-container text-on-gold-container inline-flex items-center gap-1';
      }
      if (stage3Count) stage3Count.textContent = '0 / 3 tapşırıq • İndi başlaya bilərsiniz';
      if (stage3LockBanner) stage3LockBanner.classList.add('hidden');
      if (overviewNextStage) overviewNextStage.textContent = 'Mərhələ 04';
      if (overviewNextStageSub) overviewNextStageSub.textContent = 'Karyera Hazırlığı';

      document.querySelectorAll('.stage3-task').forEach(function (card) {
        card.classList.remove('opacity-75');
        const badge = card.querySelector('.s3-badge');
        const btn = card.querySelector('.s3-btn');
        if (badge) {
          badge.innerHTML = '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">lock_open</span><span>Yeni açıldı</span>';
          badge.className = 's3-badge font-label text-label-sm px-2.5 py-1 rounded-full bg-surface-subtle text-forest-green inline-flex items-center gap-1';
        }
        if (btn) {
          btn.disabled = false;
          btn.className = 's3-btn inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-forest-green text-on-forest-green font-label text-label-md hover:bg-forest-green-hover transition-colors duration-state-change';
          btn.innerHTML = '<span class="material-symbols-outlined text-[18px]" aria-hidden="true">play_arrow</span><span>Başla</span>';
        }
      });
    }
  }

  completeBtns.forEach(function (btn) {
    const key = btn.getAttribute('data-complete-task');
    if (key && completedMap[key]) {
      applyTaskCompletedUI(key, btn);
    }
    btn.addEventListener('click', function () {
      if (!key || completedMap[key]) return;
      completedMap[key] = true;
      applyTaskCompletedUI(key, btn);
      updateSmartProgress();
    });
  });

  if (savedKeys.length > 0) updateSmartProgress();
})();
