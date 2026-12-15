/* Career Arena — video-interview page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  function hydrateVideoMetrics() {
    const st = loadStore();
    const vi = st.videoInterview || { completedCount: 6, avgScore: 82, lastScore: 84 };
    const readEl = document.getElementById('vi-readiness');
    const compEl = document.getElementById('vi-completed-count');
    const avgEl = document.getElementById('vi-avg-score');
    const repEl = document.getElementById('vi-report-score');
    if (readEl) readEl.textContent = (st.user.careerReadiness || 78) + '%';
    if (compEl) compEl.textContent = vi.completedCount + ' sessiya';
    if (avgEl) avgEl.textContent = vi.avgScore + ' / 100';
    if (repEl) repEl.textContent = vi.lastScore + ' / 100';
  }
  hydrateVideoMetrics();

  // Stage Switcher (Setup <-> Interview Room)
  const viSetup = document.getElementById('vi-setup');
  const viRoom = document.getElementById('vi-room');
  const viTabs = document.querySelectorAll('.vi-tab');
  const startNewBtn = document.getElementById('start-new-interview-btn');
  const enterRoomBtn = document.getElementById('enter-room-btn');

  function switchViTab(target) {
    if (target === 'setup') {
      if (viSetup) { viSetup.classList.remove('hidden'); viSetup.classList.add('flex'); }
      if (viRoom) { viRoom.classList.add('hidden'); viRoom.classList.remove('flex'); }
    } else {
      if (viRoom) { viRoom.classList.remove('hidden'); viRoom.classList.add('flex'); }
      if (viSetup) { viSetup.classList.add('hidden'); viSetup.classList.remove('flex'); }
    }
    viTabs.forEach(function (t) {
      const active = t.getAttribute('data-vi-tab') === target;
      t.setAttribute('aria-selected', String(active));
      if (active) {
        t.className = 'vi-tab inline-flex items-center gap-2 px-3.5 py-2 rounded font-label text-label-md bg-forest-green text-on-forest-green transition-colors duration-state-change';
      } else {
        t.className = 'vi-tab inline-flex items-center gap-2 px-3.5 py-2 rounded font-label text-label-md text-on-surface-muted hover:text-on-surface hover:bg-surface-subtle transition-colors duration-state-change';
      }
    });
  }

  viTabs.forEach(function (t) {
    t.addEventListener('click', function () {
      switchViTab(t.getAttribute('data-vi-tab'));
    });
  });
  if (startNewBtn) startNewBtn.addEventListener('click', function () { switchViTab('setup'); });
  if (enterRoomBtn) enterRoomBtn.addEventListener('click', function () { switchViTab('room'); });

  // Setup option chips
  document.querySelectorAll('.setup-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      const grp = chip.getAttribute('data-setup-group');
      document.querySelectorAll('[data-setup-group="' + grp + '"]').forEach(function (sib) {
        sib.className = 'setup-chip p-3 rounded-md border border-outline-subtle bg-surface-page font-label text-label-md text-on-surface hover:border-forest-green transition-colors duration-state-change';
      });
      chip.className = 'setup-chip p-3 rounded-md border-2 border-forest-green bg-surface-subtle font-label text-label-md text-forest-green transition-colors duration-state-change';
    });
  });

  // Interview Room Question Cycling
  const questions = [
    '“Son 6 ayda rəhbərlik etdiyiniz ən mühüm məhsul təşəbbüsünü və biznes nəticəsini qısaca təqdim edin.”',
    '“Məhsulunuzda istifadəçi saxlama (retention) göstəricisi 12% azaldıqda ilk olaraq hansı məlumatları təhlil edərdiniz və komanda ilə necə qərar verərdiniz?”',
    '“Mühəndislik resursları məhdud olduqda iki rəqib xüsusiyyət arasında prioritetləşdirməni necə aparırsınız?”',
    '“Komanda daxilində maraqlı tərəflərlə ciddi fikir ayrılığı yaşadığınız bir vəziyyəti STAR metodu ilə izah edin.”',
    '“Fintex bazarında rəqabət üstünlüyü yaratmaq üçün növbəti 90 gündə hansı eksperimentləri başladardınız?”'
  ];
  let qIdx = 1;
  const nextQBtn = document.getElementById('next-question-btn');
  const qText = document.getElementById('vi-question-text');
  const qLabel = document.getElementById('question-progress-label');
  const qBar = document.getElementById('question-progress-bar');

  if (nextQBtn) {
    nextQBtn.addEventListener('click', function () {
      qIdx = (qIdx + 1) % questions.length;
      if (qText) qText.textContent = questions[qIdx];
      if (qLabel) qLabel.textContent = 'Sual ' + (qIdx + 1) + ' / ' + questions.length;
      if (qBar) qBar.style.width = ((qIdx + 1) / questions.length) * 100 + '%';
    });
  }

  // End Interview -> Evaluate, Save & Sync Ecosystem
  const endBtn = document.getElementById('end-interview-btn');
  const reportSubtitle = document.getElementById('vi-report-subtitle');
  if (endBtn) {
    endBtn.addEventListener('click', function () {
      const st = loadStore();
      const roleSelect = document.getElementById('vi-role-select');
      const roleName = roleSelect ? roleSelect.value : st.user.targetRole;
      st.videoInterview.completedCount = (st.videoInterview.completedCount || 6) + 1;
      st.videoInterview.lastScore = Math.min(96, (st.videoInterview.lastScore || 84) + 2);
      st.videoInterview.avgScore = Math.min(94, Math.round(((st.videoInterview.avgScore || 82) + st.videoInterview.lastScore) / 2));
      st.user.careerReadiness = Math.min(98, (st.user.careerReadiness || 78) + 2);
      st.personalBranding.dynamicSuggestions = st.personalBranding.dynamicSuggestions || [];
      st.personalBranding.dynamicSuggestions.unshift({
        id: 'vi-' + Date.now(),
        title: 'Video Müsahibə: ' + roleName + ' (' + st.videoInterview.lastScore + '/100)',
        detail: 'Son video müsahibə qiymətləndirməsi və STAR cavab strukturu nailiyyətini profilinizə əlavə edin.'
      });
      st.events.unshift('Video Müsahibə → ' + roleName + ' hesabatı yaradıldı (' + st.videoInterview.lastScore + '/100)');
      saveStore(st);
      hydrateVideoMetrics();
      if (reportSubtitle) {
        reportSubtitle.textContent = roleName + ' simulyasiyası tamamlandı — nəticə Career Arena profilinizlə sinxronlaşdırıldı.';
      }
    });
  }

  // Mic & Cam toggles
  const micBtn = document.getElementById('toggle-mic-btn');
  const camBtn = document.getElementById('toggle-cam-btn');
  const micStatus = document.getElementById('vi-mic-status');
  const pipMicIcon = document.getElementById('pip-mic-icon');
  const pipCamState = document.getElementById('pip-cam-state');
  const waveBars = document.querySelectorAll('#vi-waveform span');
  let micOn = true;
  let camOn = true;

  if (micBtn) {
    micBtn.addEventListener('click', function () {
      micOn = !micOn;
      micBtn.innerHTML = micOn
        ? '<span class="material-symbols-outlined text-[18px] text-forest-green" aria-hidden="true">mic</span><span>Mikrofon: Açıq</span>'
        : '<span class="material-symbols-outlined text-[18px] text-error" aria-hidden="true">mic_off</span><span>Mikrofon: Bağlı</span>';
      if (micStatus) micStatus.textContent = micOn ? 'Cavabınız dinlənilir...' : 'Mikrofon söndürülüb';
      if (pipMicIcon) {
        pipMicIcon.textContent = micOn ? 'mic' : 'mic_off';
        pipMicIcon.className = micOn
          ? 'material-symbols-outlined text-[14px] text-gold-accent'
          : 'material-symbols-outlined text-[14px] text-error';
      }
      waveBars.forEach(function (b) {
        if (micOn) b.classList.add('voice-bar-active');
        else b.classList.remove('voice-bar-active');
      });
    });
  }

  if (camBtn) {
    camBtn.addEventListener('click', function () {
      camOn = !camOn;
      camBtn.innerHTML = camOn
        ? '<span class="material-symbols-outlined text-[18px] text-forest-green" aria-hidden="true">videocam</span><span>Kamera: Açıq</span>'
        : '<span class="material-symbols-outlined text-[18px] text-error" aria-hidden="true">videocam_off</span><span>Kamera: Bağlı</span>';
      if (pipCamState) pipCamState.textContent = camOn ? 'Kamera aktivdir' : 'Kamera bağlıdır';
    });
  }
})();
