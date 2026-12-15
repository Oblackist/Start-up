/* Career Arena — speaking-mentor page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  // Hydrate overview from store
  function hydrateSpeakingMetrics() {
    const st = loadStore();
    const sm = st.speakingMentor || { sessions: 24, avgScore: 81 };
    const ringEl = document.getElementById('speaking-overall-ring');
    const cardEl = document.getElementById('speaking-overall-card');
    const subEl = document.getElementById('speaking-sessions-sub');
    const sessCardEl = document.getElementById('speaking-sessions-card');
    if (ringEl) ringEl.textContent = sm.avgScore + '%';
    if (cardEl) cardEl.textContent = sm.avgScore + '%';
    if (subEl) subEl.textContent = sm.sessions + ' məşq tamamlanıb';
    if (sessCardEl) sessCardEl.textContent = sm.sessions + ' məşq';
    const sttText = document.getElementById('stt-transcript-text');
    if (sttText && sm.lastTranscript) sttText.textContent = '“' + sm.lastTranscript + '”';
  }
  hydrateSpeakingMetrics();

  // Language selection toggle
  const langCards = document.querySelectorAll('.lang-card');
  langCards.forEach(function (card) {
    card.addEventListener('click', function () {
      langCards.forEach(function (c) {
        c.classList.remove('border-2', 'border-forest-green');
        c.classList.add('border', 'border-outline-subtle');
        const st = c.querySelector('.lang-status');
        if (st) {
          st.textContent = 'Seçmək üçün toxunun';
          st.className = 'lang-status font-label text-label-sm text-on-surface-muted';
        }
      });
      card.classList.remove('border', 'border-outline-subtle');
      card.classList.add('border-2', 'border-forest-green');
      const activeSt = card.querySelector('.lang-status');
      if (activeSt) {
        activeSt.innerHTML = '<span class="material-symbols-outlined text-[16px]" style="font-variation-settings: \'FILL\' 1;" aria-hidden="true">check_circle</span><span>Aktiv dil</span>';
        activeSt.className = 'lang-status font-label text-label-sm text-forest-green inline-flex items-center gap-1';
      }
    });
  });

  // Voice state pills & waveform toggle + 5-Stage STT Workflow
  const statePills = document.querySelectorAll('.voice-state-pill');
  const statusText = document.getElementById('voice-status-text');
  const waveBars = document.querySelectorAll('#waveform-bars span');
  const stagePills = document.querySelectorAll('.sp-stage-pill');
  const sttStatus = document.getElementById('stt-save-status');
  const sttText = document.getElementById('stt-transcript-text');
  const stateMessages = {
    listening: 'Mikrofon aktivdir — səlis danışın, AI nitqinizi real vaxtda izləyir',
    processing: 'Səsiniz təhlil edilir — qrammatika və söz seçimi yoxlanılır...',
    speaking: 'AI mentor nümunə tələffüzü və düzəlişi səsləndirir'
  };

  function highlightStage(activeStep) {
    stagePills.forEach(function (pill) {
      const step = Number(pill.getAttribute('data-sp-stage'));
      const badge = pill.querySelector('span:first-child');
      const label = pill.querySelector('span:last-child');
      if (step <= activeStep) {
        pill.className = 'sp-stage-pill p-2.5 rounded-lg bg-surface-subtle border border-forest-green/30 flex items-center gap-2';
        if (badge) badge.className = 'w-5 h-5 rounded-full bg-forest-green text-on-forest-green font-mono text-mono-sm flex items-center justify-center shrink-0';
        if (label) label.className = 'font-label text-label-sm text-forest-green';
      } else {
        pill.className = 'sp-stage-pill p-2.5 rounded-lg bg-surface-page border border-outline-subtle flex items-center gap-2';
        if (badge) badge.className = 'w-5 h-5 rounded-full bg-surface-muted text-on-surface-muted font-mono text-mono-sm flex items-center justify-center shrink-0';
        if (label) label.className = 'font-label text-label-sm text-on-surface-muted';
      }
    });
  }

  function setVoiceState(state) {
    statePills.forEach(function (p) {
      const active = p.getAttribute('data-voice-state') === state;
      if (active) {
        p.className = 'voice-state-pill px-3.5 py-1.5 rounded-full bg-forest-green text-on-forest-green font-label text-label-sm transition-colors duration-state-change';
      } else {
        p.className = 'voice-state-pill px-3.5 py-1.5 rounded-full bg-surface-page border border-outline-subtle text-on-surface-muted font-label text-label-sm transition-colors duration-state-change';
      }
    });
    if (statusText && stateMessages[state]) statusText.textContent = stateMessages[state];
    waveBars.forEach(function (bar) {
      if (state === 'processing') bar.classList.remove('wave-bar-active');
      else bar.classList.add('wave-bar-active');
    });
  }

  statePills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      const s = pill.getAttribute('data-voice-state');
      if (s) setVoiceState(s);
    });
  });

  const pauseBtn = document.getElementById('pause-rec-btn');
  const stopBtn = document.getElementById('stop-rec-btn');
  const playbackBtn = document.getElementById('playback-btn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      waveBars.forEach(function (b) { b.classList.remove('wave-bar-active'); });
      if (statusText) statusText.textContent = 'Məşq müvəqqəti dayandırıldı — davam etmək üçün mikrofonu seçin';
    });
  }
  if (stopBtn) {
    stopBtn.addEventListener('click', function () {
      setVoiceState('processing');
      highlightStage(2);
      if (sttStatus) sttStatus.textContent = 'STT transkripsiya hazırlanır...';
      setTimeout(function () {
        highlightStage(3);
        if (sttText) sttText.textContent = '“Bu layihədə bir sıra vacib tapşırıqları yerinə yetirmişəm və komanda KPI-larını 18% artırmışıq.”';
        if (sttStatus) sttStatus.textContent = 'Dil təhlili və düzəlişlər tətbiq edilir...';
      }, 450);
      setTimeout(function () {
        highlightStage(5);
        const st = loadStore();
        st.speakingMentor.sessions = (st.speakingMentor.sessions || 24) + 1;
        st.speakingMentor.lastScore = Math.min(96, (st.speakingMentor.lastScore || 84) + 2);
        st.speakingMentor.avgScore = Math.min(94, Math.round(((st.speakingMentor.avgScore || 81) + st.speakingMentor.lastScore) / 2));
        st.speakingMentor.lastTranscript = 'Bu layihədə bir sıra vacib tapşırıqları yerinə yetirmişəm və komanda KPI-larını 18% artırmışıq.';
        st.user.careerReadiness = Math.min(98, (st.user.careerReadiness || 78) + 1);
        st.events.unshift('Danışıq Mentoru → Yeni nitq sessiyası təhlil edildi (' + st.speakingMentor.lastScore + '%)');
        saveStore(st);
        hydrateSpeakingMetrics();
        if (sttStatus) sttStatus.textContent = 'Yadda saxlandı • Ümumi göstərici: ' + st.speakingMentor.avgScore + '%';
        if (statusText) statusText.textContent = 'Təhlil tamamlandı və nəticə Career Arena profilinizə əlavə edildi!';
      }, 950);
    });
  }
  if (playbackBtn) {
    playbackBtn.addEventListener('click', function () { setVoiceState('speaking'); });
  }

  // Exercise selection updates live studio instruction
  const exerciseData = {
    free: { title: 'Sərbəst danışıq', meta: '10 dəq • Orta', prompt: '“Son 6 ayda öyrəndiyiniz ən vacib peşəkar dərsi 60 saniyə ərzində aydın şəkildə izah edin.”' },
    daily: { title: 'Gündəlik dialoqlar', meta: '12 dəq • Başlanğıc', prompt: '“Gündəlik komanda görüşündə tapşırıq statusunu və gecikmə səbəbini nəzakətli və aydın şəkildə bildirin.”' },
    interview: { title: 'İş müsahibəsinə hazırlıq', meta: '20 dəq • Yüksək', prompt: '“STAR metodundan istifadə edərək komanda daxilindəki fikir ayrılığını necə həll etdiyinizi danışın.”' },
    en: { title: 'İngilis dilində danışıq', meta: '15 dəq • Orta', prompt: '“Explain how you prioritize competing product features when engineering capacity is limited (60–90 seconds).”' },
    az: { title: 'Azərbaycan dilində düzgün nitq', meta: '15 dəq • Orta', prompt: '“Son iş yerinizdə və ya layihənizdə qarşılaşdığınız çətin bir problemi necə həll etdiyinizi 60–90 saniyə ərzində rəsmi, aydın və ədəbi dil normalarına uyğun şəkildə izah edin.”' },
    pitch: { title: 'Peşəkar təqdimat', meta: '18 dəq • Yüksək', prompt: '“Yeni rəqəmsal məhsul təşəbbüsünün biznes dəyərini və gözlənilən KPI təsirini rəhbərliyə təqdim edin.”' }
  };

  const exCards = document.querySelectorAll('.exercise-card');
  const exTitle = document.getElementById('active-exercise-title');
  const exMeta = document.getElementById('active-exercise-meta');
  const exPrompt = document.getElementById('active-exercise-prompt');

  exCards.forEach(function (card) {
    card.addEventListener('click', function () {
      const key = card.getAttribute('data-exercise-card');
      const info = exerciseData[key];
      if (!info) return;
      exCards.forEach(function (c) {
        c.classList.remove('border-2', 'border-forest-green');
        c.classList.add('border', 'border-outline-subtle');
      });
      card.classList.remove('border', 'border-outline-subtle');
      card.classList.add('border-2', 'border-forest-green');
      if (exTitle) exTitle.textContent = info.title;
      if (exMeta) exMeta.textContent = info.meta;
      if (exPrompt) exPrompt.textContent = info.prompt;
    });
  });

  // Interactive Progress Analytics Chart Switcher
  const chartDatasets = {
    weekly: {
      title: 'Həftəlik danışıq irəliləyişi',
      delta: '+9% artım',
      summary: 'Həftəlik xülasə: 7 gündə 9 məşq, 2s 45dəq aktiv danışıq və +11% tələffüz dəqiqliyi.',
      values: ['55%', '62%', '60%', '72%', '78%', '82%', '90%'],
      heights: [55, 62, 60, 72, 78, 82, 90]
    },
    frequency: {
      title: 'Danışıq məşq tezliyi (dəq)',
      delta: '165 dəq / həftə',
      summary: 'Həftəlik xülasə: Orta gündəlik məşq müddəti 24 dəqiqə təşkil edib.',
      values: ['15d', '20d', '18d', '25d', '27d', '28d', '32d'],
      heights: [45, 60, 54, 75, 80, 84, 95]
    },
    pronunciation: {
      title: 'Tələffüz aydınlığı inkişafı',
      delta: '+11% dəqiqlik',
      summary: 'Həftəlik xülasə: İngilis və Azərbaycan dillərində vurğu və diksiya 79%-ə yüksəlib.',
      values: ['68%', '70%', '71%', '74%', '75%', '77%', '79%'],
      heights: [68, 70, 71, 74, 75, 77, 79]
    },
    vocabulary: {
      title: 'Söz ehtiyatı artımı (yeni ifadə)',
      delta: '+38 ifadə',
      summary: 'Həftəlik xülasə: İşgüzar ünsiyyətdə 38 yeni peşəkar termin və ifadə aktivləşdirilib.',
      values: ['+3', '+4', '+5', '+6', '+6', '+7', '+7'],
      heights: [42, 55, 65, 76, 78, 88, 92]
    },
    completed: {
      title: 'Tamamlanmış məşqlər (gündəlik)',
      delta: '9 məşq tamamlandı',
      summary: 'Həftəlik xülasə: Planlaşdırılan bütün 9 nitq məşqi vaxtında tamamlanıb.',
      values: ['1', '1', '1', '1', '2', '1', '2'],
      heights: [48, 48, 48, 48, 90, 48, 92]
    }
  };

  const chartTabs = document.querySelectorAll('.chart-tab');
  const chartTitle = document.getElementById('chart-title');
  const chartDelta = document.getElementById('chart-delta');
  const chartSummaryNote = document.getElementById('chart-summary-note');
  const dayButtons = document.querySelectorAll('.chart-day-btn');

  chartTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const key = tab.getAttribute('data-chart-tab');
      const data = chartDatasets[key];
      if (!data) return;

      chartTabs.forEach(function (t) {
        const active = t === tab;
        t.setAttribute('aria-selected', String(active));
        if (active) {
          t.className = 'chart-tab px-3 py-1.5 rounded-full bg-forest-green text-on-forest-green font-label text-label-sm transition-colors duration-state-change';
        } else {
          t.className = 'chart-tab px-3 py-1.5 rounded-full bg-surface-page border border-outline-subtle text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change';
        }
      });

      if (chartTitle) chartTitle.textContent = data.title;
      if (chartDelta) chartDelta.textContent = data.delta;
      if (chartSummaryNote) chartSummaryNote.textContent = data.summary;

      dayButtons.forEach(function (btn, idx) {
        const valEl = btn.querySelector('.chart-val');
        const barEl = btn.querySelector('.chart-bar');
        if (valEl) valEl.textContent = data.values[idx];
        if (barEl) barEl.style.height = data.heights[idx] + '%';
      });
    });
  });
})();
