/* Career Arena — cv-analyzer page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  const appState = loadStore();
  const syncFileBadge = document.getElementById('cv-sync-file-badge');
  if (syncFileBadge && appState.cv) {
    syncFileBadge.textContent = appState.cv.fileName + ' • ' + appState.cv.score + '/100';
  }

  // Stage switcher logic (Upload -> Process -> Report)
  const stageSections = {
    upload: document.getElementById('stage-upload'),
    process: document.getElementById('stage-process'),
    report: document.getElementById('stage-report')
  };
  const stageTabs = document.querySelectorAll('.stage-tab');
  const stageTriggers = document.querySelectorAll('[data-stage-btn]');

  function switchStage(target) {
    Object.keys(stageSections).forEach(function (key) {
      const el = stageSections[key];
      if (!el) return;
      if (key === target) {
        el.classList.remove('hidden');
        el.classList.add('flex');
      } else {
        el.classList.add('hidden');
        el.classList.remove('flex');
      }
    });

    stageTabs.forEach(function (tab) {
      const isActive = tab.getAttribute('data-stage-btn') === target;
      tab.setAttribute('aria-selected', String(isActive));
      if (isActive) {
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
        if (target === 'process') {
          runProcessAnimation();
        }
      }
    });
  });

  // Upload simulation + Error state
  const dropzone = document.getElementById('cv-dropzone');
  const fileInput = document.getElementById('cv-file-input');
  const selectBtn = document.getElementById('cv-select-btn');
  const progressBox = document.getElementById('upload-progress-box');
  const errorBox = document.getElementById('upload-error-box');
  const errorMsg = document.getElementById('upload-error-msg');
  const retryBtn = document.getElementById('upload-retry-btn');
  const uploadFilename = document.getElementById('upload-filename');
  const uploadPercent = document.getElementById('upload-percent');
  const uploadBar = document.getElementById('upload-bar');
  const uploadStepNote = document.getElementById('upload-step-note');

  function showUploadError(msg) {
    if (progressBox) progressBox.classList.add('hidden');
    if (errorMsg && msg) errorMsg.textContent = msg;
    if (errorBox) errorBox.classList.remove('hidden');
  }

  function startSimulatedUpload(name, sizeBytes) {
    const fileName = name || 'Ad_Soyad_CV.pdf';
    if (errorBox) errorBox.classList.add('hidden');
    if (!/\.(pdf|doc|docx)$/i.test(fileName)) {
      showUploadError('“' + fileName + '” formatı dəstəklənmir. Zəhmət olmasa yalnız PDF və ya DOCX faylı yükləyin.');
      return;
    }
    if (sizeBytes && sizeBytes > 10 * 1024 * 1024) {
      showUploadError('Fayl ölçüsü 10 MB limitini aşır. Daha yığcam PDF və ya DOCX seçin.');
      return;
    }
    if (!progressBox || !uploadBar || !uploadPercent || !uploadFilename) return;
    uploadFilename.textContent = fileName;
    progressBox.classList.remove('hidden');
    let pct = 0;
    uploadBar.style.width = '0%';
    uploadPercent.textContent = '0%';
    const notes = ['Fayl emal olunur...', 'Mətn çıxarılır (OCR/Parser)...', 'Bacarıqlar müəyyən edilir...', 'AI təhlili üçün hazırlanır...', 'Tamamlandı!'];

    const timer = setInterval(function () {
      pct += 20;
      if (pct > 100) pct = 100;
      uploadBar.style.width = pct + '%';
      uploadPercent.textContent = pct + '%';
      if (uploadStepNote) uploadStepNote.textContent = notes[Math.min(notes.length - 1, Math.floor(pct / 25))];
      if (pct >= 100) {
        clearInterval(timer);
        const st = loadStore();
        st.cv.fileName = fileName;
        st.cv.analyzedAt = '10 Dekabr 2026';
        st.events.unshift('CV Analizatoru → ' + fileName + ' emal edildi');
        saveStore(st);
        if (syncFileBadge) syncFileBadge.textContent = fileName + ' • ' + st.cv.score + '/100';
        setTimeout(function () {
          progressBox.classList.add('hidden');
          switchStage('process');
          runProcessAnimation();
        }, 350);
      }
    }, 180);
  }

  if (selectBtn && fileInput) {
    selectBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      fileInput.click();
    });
  }
  if (dropzone && fileInput) {
    dropzone.addEventListener('click', function () {
      fileInput.click();
    });
    dropzone.addEventListener('dragover', function (e) {
      e.preventDefault();
      dropzone.classList.add('border-forest-green', 'bg-surface-subtle/40');
    });
    dropzone.addEventListener('dragleave', function () {
      dropzone.classList.remove('border-forest-green', 'bg-surface-subtle/40');
    });
    dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      dropzone.classList.remove('border-forest-green', 'bg-surface-subtle/40');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      startSimulatedUpload(file ? file.name : 'Ad_Soyad_CV.pdf', file ? file.size : 0);
    });
  }
  if (fileInput) {
    fileInput.addEventListener('change', function () {
      const file = fileInput.files && fileInput.files[0];
      if (file) startSimulatedUpload(file.name, file.size);
    });
  }
  if (retryBtn && errorBox) {
    retryBtn.addEventListener('click', function () {
      errorBox.classList.add('hidden');
    });
  }

  // Animated AI Analysis Process (6 steps)
  let processTimer = null;
  const replayBtn = document.getElementById('replay-process-btn');
  const processBar = document.getElementById('process-master-bar');
  const processPct = document.getElementById('process-overall-pct');
  const processStatusLabel = document.getElementById('process-status-label');
  const stepRows = document.querySelectorAll('.process-step');

  function renderStepState(activeIndex) {
    const total = stepRows.length;
    const pct = Math.min(100, Math.round(((activeIndex + 1) / total) * 100));
    if (processBar) processBar.style.width = pct + '%';
    if (processPct) processPct.textContent = pct + '%';
    if (processStatusLabel) {
      processStatusLabel.textContent = activeIndex >= total
        ? 'Bütün 6 mərhələ uğurla tamamlandı və Mərkəzi Profil yeniləndi!'
        : (activeIndex + 1) + ' / ' + total + ' addım icra olunur...';
    }

    stepRows.forEach(function (row, idx) {
      const icon = row.querySelector('.step-icon');
      const badge = row.querySelector('.step-badge');
      row.className = 'process-step p-3.5 rounded-md border flex items-center justify-between gap-gutter-md transition-colors duration-state-change';

      if (idx < activeIndex || activeIndex >= total) {
        row.classList.add('bg-surface-subtle/60', 'border-outline-subtle');
        if (icon) {
          icon.textContent = 'check_circle';
          icon.className = 'step-icon material-symbols-outlined text-[20px] text-forest-green shrink-0';
          icon.style.fontVariationSettings = "'FILL' 1";
        }
        if (badge) {
          badge.textContent = 'Tamamlandı';
          badge.className = 'step-badge font-label text-label-sm px-2.5 py-1 rounded-full bg-success-container text-on-success-container shrink-0';
        }
      } else if (idx === activeIndex) {
        row.classList.add('bg-gold-container/50', 'border-gold-accent/40');
        if (icon) {
          icon.textContent = 'autorenew';
          icon.className = 'step-icon material-symbols-outlined text-[20px] text-gold-text shrink-0';
          icon.style.fontVariationSettings = '';
        }
        if (badge) {
          badge.textContent = 'Təhlil edilir';
          badge.className = 'step-badge font-label text-label-sm px-2.5 py-1 rounded-full bg-gold-container text-on-gold-container shrink-0';
        }
      } else {
        row.classList.add('bg-surface-page', 'border-outline-subtle');
        if (icon) {
          icon.textContent = 'radio_button_unchecked';
          icon.className = 'step-icon material-symbols-outlined text-[20px] text-on-surface-muted shrink-0';
          icon.style.fontVariationSettings = '';
        }
        if (badge) {
          badge.textContent = 'Gözləyir';
          badge.className = 'step-badge font-label text-label-sm px-2.5 py-1 rounded-full bg-surface-muted text-on-surface-muted shrink-0';
        }
      }
    });
  }

  function runProcessAnimation() {
    if (processTimer) clearInterval(processTimer);
    let step = 0;
    renderStepState(step);
    processTimer = setInterval(function () {
      step += 1;
      renderStepState(step);
      if (step >= stepRows.length) {
        clearInterval(processTimer);
      }
    }, 650);
  }

  if (replayBtn) {
    replayBtn.addEventListener('click', runProcessAnimation);
  }
})();
