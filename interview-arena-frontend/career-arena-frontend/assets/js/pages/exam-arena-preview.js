/* Career Arena — exam-arena-preview page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  function hydrateExamKpis() {
    const st = loadStore();
    const ea = st.examArena || { completedCount: 9, avgScore: 81 };
    const compEl = document.getElementById('exam-completed-kpi');
    const avgEl = document.getElementById('exam-avg-kpi');
    if (compEl) compEl.textContent = ea.completedCount + ' imtahan';
    if (avgEl) avgEl.textContent = ea.avgScore + ' / 100';
  }
  hydrateExamKpis();

  // Category Filter for Exam Cards
  const filterBtns = document.querySelectorAll('.exam-filter');
  const examCards = document.querySelectorAll('.exam-card');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const cat = btn.getAttribute('data-exam-filter');
      filterBtns.forEach(function (b) {
        if (b === btn) {
          b.className = 'exam-filter px-3 py-1.5 rounded-full bg-forest-green text-on-forest-green font-label text-label-sm transition-colors duration-state-change';
        } else {
          b.className = 'exam-filter px-3 py-1.5 rounded-full bg-surface-page text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change';
        }
      });
      examCards.forEach(function (card) {
        if (cat === 'all' || card.getAttribute('data-exam-cat') === cat) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Start Exam Simulation Banner & Complete Sync
  const simBanner = document.getElementById('exam-sim-banner');
  const simTitle = document.getElementById('exam-sim-title');
  const simDesc = document.getElementById('exam-sim-desc');
  const simClose = document.getElementById('exam-sim-close');
  const completeSimBtn = document.getElementById('complete-exam-sim-btn');
  let activeExamName = 'SQL və Məlumat Sorğuları (Praktik)';

  document.querySelectorAll('.start-exam-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeExamName = btn.getAttribute('data-start-exam') || activeExamName;
      if (simTitle) simTitle.textContent = activeExamName + ' — Test simulyasiyası aktivdir';
      if (simDesc) simDesc.textContent = 'Seçilmiş test üzrə sual paketi aktivləşdirildi. Tamamladıqda nəticə avtomatik bütün modullara ötürüləcək.';
      if (completeSimBtn) {
        completeSimBtn.disabled = false;
        completeSimBtn.textContent = 'Testi tamamla və sinxronlaşdır';
      }
      if (simBanner) simBanner.classList.remove('hidden');
    });
  });

  if (completeSimBtn) {
    completeSimBtn.addEventListener('click', function () {
      const st = loadStore();
      const lower = activeExamName.toLowerCase();
      let newScore = 86;
      if (lower.indexOf('sql') !== -1) {
        st.examArena.scores.sql = Math.min(96, Math.max(84, (st.examArena.scores.sql || 72) + 12));
        newScore = st.examArena.scores.sql;
      } else if (lower.indexOf('excel') !== -1) {
        st.examArena.scores.excel = Math.min(96, Math.max(83, (st.examArena.scores.excel || 74) + 9));
        newScore = st.examArena.scores.excel;
      } else if (lower.indexOf('ingilis') !== -1) {
        st.examArena.scores.english = Math.min(96, (st.examArena.scores.english || 86) + 4);
        newScore = st.examArena.scores.english;
      } else {
        st.examArena.scores.pm = Math.min(98, (st.examArena.scores.pm || 88) + 4);
        newScore = st.examArena.scores.pm;
      }
      st.examArena.completedCount = (st.examArena.completedCount || 9) + 1;
      const vals = Object.values(st.examArena.scores);
      st.examArena.avgScore = Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length);
      st.user.careerReadiness = Math.min(98, (st.user.careerReadiness || 78) + 2);
      st.personalBranding.dynamicSuggestions = st.personalBranding.dynamicSuggestions || [];
      st.personalBranding.dynamicSuggestions.unshift({
        id: 'exam-' + Date.now(),
        title: 'Exam Arena: ' + activeExamName + ' (' + newScore + '/100)',
        detail: 'Yeni qiymətləndirmə nəticəsini təsdiqlənmiş bacarıq kimi Dinamik CV-yə əlavə edin.'
      });
      st.events.unshift('Exam Arena → ' + activeExamName + ' tamamlandı (' + newScore + '/100)');
      saveStore(st);
      hydrateExamKpis();
      if (simTitle) simTitle.textContent = activeExamName + ' — ' + newScore + ' / 100 ilə tamamlandı!';
      if (simDesc) simDesc.textContent = 'Nəticə Karyera Uyğunluğu, İnkişaf Yol Xəritəsi və Şəxsi Brendinqə sinxronlaşdırıldı.';
      completeSimBtn.disabled = true;
      completeSimBtn.textContent = 'Sinxronlaşdırıldı ✓';
    });
  }

  if (simClose && simBanner) {
    simClose.addEventListener('click', function () {
      simBanner.classList.add('hidden');
    });
  }

  // Progress Analytics Tabs
  const analyticsTabs = document.querySelectorAll('.analytics-tab');
  const panelScores = document.getElementById('analytics-panel-scores');
  const panelHistory = document.getElementById('analytics-panel-history');
  analyticsTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const target = tab.getAttribute('data-analytics-tab');
      analyticsTabs.forEach(function (t) {
        if (t === tab) {
          t.className = 'analytics-tab px-3 py-1.5 rounded bg-forest-green text-on-forest-green font-label text-label-sm transition-colors duration-state-change';
        } else {
          t.className = 'analytics-tab px-3 py-1.5 rounded text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change';
        }
      });
      if (target === 'scores') {
        if (panelScores) { panelScores.classList.remove('hidden'); panelScores.classList.add('flex'); }
        if (panelHistory) { panelHistory.classList.add('hidden'); panelHistory.classList.remove('flex'); }
      } else {
        if (panelHistory) { panelHistory.classList.remove('hidden'); panelHistory.classList.add('flex'); }
        if (panelScores) { panelScores.classList.add('hidden'); panelScores.classList.remove('flex'); }
      }
    });
  });

  // Exam Results Synchronization Interactive Flow
  const syncStateBtns = document.querySelectorAll('.sync-state-btn');
  const syncGlobalBadge = document.getElementById('sync-global-badge');
  const syncStep3Icon = document.getElementById('sync-step3-icon');
  const syncStep3Desc = document.getElementById('sync-step3-desc');
  const syncStep4Pill = document.getElementById('sync-step4-pill');
  const syncStep4Desc = document.getElementById('sync-step4-desc');
  const syncStep5Pill = document.getElementById('sync-step5-pill');
  const syncStep5Desc = document.getElementById('sync-step5-desc');
  const syncStep6Pill = document.getElementById('sync-step6-pill');
  const syncStep6Desc = document.getElementById('sync-step6-desc');

  function applySyncFlowState(mode) {
    syncStateBtns.forEach(function (b) {
      if (b.getAttribute('data-sync-state') === mode) {
        b.className = 'sync-state-btn px-3 py-1.5 rounded bg-forest-green text-on-forest-green font-label text-label-sm transition-colors duration-state-change';
      } else {
        b.className = 'sync-state-btn px-3 py-1.5 rounded text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change';
      }
    });

    if (mode === 'synced') {
      if (syncGlobalBadge) {
        syncGlobalBadge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm';
        syncGlobalBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-forest-green"></span><span>Sinxronizasiya edildi</span>';
      }
      if (syncStep3Icon) { syncStep3Icon.textContent = 'check_circle'; syncStep3Icon.className = 'material-symbols-outlined text-[18px] text-forest-green'; }
      if (syncStep3Desc) syncStep3Desc.textContent = 'Exam Arena modulunda 48 suallıq praktik imtahan uğurla tamamlandı (84 / 100).';
      if (syncStep4Pill) { syncStep4Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container'; syncStep4Pill.textContent = 'Sinxronizasiya edildi'; }
      if (syncStep4Desc) syncStep4Desc.textContent = 'Exam Arena nəticə paketi (84 bal, mövzu analitikası) təhlükəsiz şəkildə qəbul edildi.';
      if (syncStep5Pill) { syncStep5Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container tabular-nums'; syncStep5Pill.textContent = '78% → 82%'; }
      if (syncStep5Desc) syncStep5Desc.textContent = 'SQL statistikası 72%-dən 84%-ə, Karyera Hazırlığı isə 78%-dən 82%-ə yüksəldildi.';
      if (syncStep6Pill) { syncStep6Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-success-container text-on-success-container'; syncStep6Pill.textContent = 'Yeniləndi'; }
      if (syncStep6Desc) syncStep6Desc.textContent = 'SQL JOIN tapşırığı tamamlandı kimi işarələndi; növbəti addım: Məhsul KPI Analitikası.';
    } else if (mode === 'pending') {
      if (syncGlobalBadge) {
        syncGlobalBadge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm';
        syncGlobalBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-gold-accent"></span><span>Nəticə gözlənilir</span>';
      }
      if (syncStep3Icon) { syncStep3Icon.textContent = 'schedule'; syncStep3Icon.className = 'material-symbols-outlined text-[18px] text-gold-text'; }
      if (syncStep3Desc) syncStep3Desc.textContent = 'İstifadəçi Exam Arena modulunda testi davam etdirir (65% tamamlanıb).';
      if (syncStep4Pill) { syncStep4Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container'; syncStep4Pill.textContent = 'Nəticə gözlənilir'; }
      if (syncStep4Desc) syncStep4Desc.textContent = 'Test tamamlandıqdan dərhal sonra nəticə Interview Arena-ya ötürüləcək.';
      if (syncStep5Pill) { syncStep5Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container tabular-nums'; syncStep5Pill.textContent = 'Gözləmədə (78%)'; }
      if (syncStep5Desc) syncStep5Desc.textContent = 'Profil və karyera hazırlığı balı yeni nəticə daxil olduqdan sonra yenilənəcək.';
      if (syncStep6Pill) { syncStep6Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container'; syncStep6Pill.textContent = 'Planlaşdırılıb'; }
      if (syncStep6Desc) syncStep6Desc.textContent = 'İnkişaf Yol Xəritəsi imtahan nəticəsinə uyğun olaraq növbəti məşqi seçəcək.';
    } else if (mode === 'error') {
      if (syncGlobalBadge) {
        syncGlobalBadge.className = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-error-container text-on-error-container font-label text-label-sm';
        syncGlobalBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-error"></span><span>Sinxronizasiya xətası</span>';
      }
      if (syncStep3Icon) { syncStep3Icon.textContent = 'check_circle'; syncStep3Icon.className = 'material-symbols-outlined text-[18px] text-forest-green'; }
      if (syncStep3Desc) syncStep3Desc.textContent = 'Exam Arena testi tamamlandı (86 / 100), lakin şəbəkə cavabı gecikdi.';
      if (syncStep4Pill) { syncStep4Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-error-container text-on-error-container'; syncStep4Pill.textContent = 'Sinxronizasiya xətası'; }
      if (syncStep4Desc) syncStep4Desc.textContent = 'Nəticə ötürülməsi zamanı əlaqə kəsildi. Paket buferdə qorunur və yenidən cəhd gözləyir.';
      if (syncStep5Pill) { syncStep5Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-error-container text-on-error-container'; syncStep5Pill.textContent = 'Yenilənmədi'; }
      if (syncStep5Desc) syncStep5Desc.textContent = 'Sinxronizasiya bərpa olunana qədər əvvəlki bacarıq göstəriciləri saxlanılır.';
      if (syncStep6Pill) { syncStep6Pill.className = 'font-label text-label-sm px-2 py-0.5 rounded-full bg-error-container text-on-error-container'; syncStep6Pill.textContent = 'Dayandırılıb'; }
      if (syncStep6Desc) syncStep6Desc.textContent = 'Nəticə təsdiqləndikdən sonra Yol Xəritəsi avtomatik yenilənəcək.';
    }
  }

  syncStateBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySyncFlowState(btn.getAttribute('data-sync-state'));
    });
  });

  const retrySyncBtn = document.getElementById('retry-sync-btn');
  const syncErrCard = document.getElementById('sync-error-sample-card');
  const syncErrPill = document.getElementById('sync-error-sample-pill');
  const syncErrDesc = document.getElementById('sync-error-sample-desc');
  if (retrySyncBtn) {
    retrySyncBtn.addEventListener('click', function () {
      retrySyncBtn.disabled = true;
      retrySyncBtn.textContent = 'Sinxronizasiya edilir...';
      setTimeout(function () {
        if (syncErrCard) syncErrCard.className = 'h-full p-gutter-md rounded-lg bg-surface border border-outline-subtle flex flex-col justify-between gap-3';
        if (syncErrPill) {
          syncErrPill.className = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm';
          syncErrPill.innerHTML = '<span class="material-symbols-outlined text-[14px]" aria-hidden="true">check_circle</span><span>Sinxronizasiya edildi</span>';
        }
        if (syncErrDesc) syncErrDesc.textContent = 'Nəticə (86 / 100) uğurla bərpa olundu və profilə əlavə edildi.';
        retrySyncBtn.className = 'w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-surface-subtle text-forest-green font-label text-label-sm';
        retrySyncBtn.innerHTML = '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">done_all</span><span>Sinxronlaşdırıldı</span>';
        applySyncFlowState('synced');
      }, 500);
    });
  }
})();
