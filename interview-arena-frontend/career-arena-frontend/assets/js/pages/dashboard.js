/* Career Arena — dashboard page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  // Hydrate Dashboard KPIs from CareerArenaStore
  (function hydrateDashboard() {
    const st = loadStore();
    const kpiCards = document.querySelectorAll('section[aria-label="Əsas göstəricilər"] article');
    if (kpiCards[0] && st.user) {
      const valEl = kpiCards[0].querySelector('p.text-headline-lg');
      const barEl = kpiCards[0].querySelector('.bg-forest-green');
      if (valEl) valEl.textContent = st.user.careerReadiness + '%';
      if (barEl) barEl.style.width = st.user.careerReadiness + '%';
    }
    if (kpiCards[2] && st.examArena && st.videoInterview) {
      const valEl = kpiCards[2].querySelector('p.text-headline-lg');
      const subEl = kpiCards[2].querySelector('p.text-body-sm');
      const total = (st.examArena.completedCount || 9) + (st.videoInterview.completedCount || 6);
      if (valEl) valEl.textContent = String(total);
      if (subEl) subEl.textContent = (st.videoInterview.completedCount || 6) + ' video müsahibə, ' + (st.examArena.completedCount || 9) + ' test';
    }
  })();

  // Interactive task completion toggles
  const taskButtons = document.querySelectorAll('[data-task-toggle]');
  const remainingCountEl = document.getElementById('tasks-remaining-count');

  function updateRemainingCount() {
    if (!remainingCountEl) return;
    let remaining = 0;
    taskButtons.forEach(function (btn) {
      if (btn.getAttribute('data-completed') !== 'true') {
        remaining += 1;
      }
    });
    remainingCountEl.textContent = String(remaining);
  }

  taskButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const isCompleted = btn.getAttribute('data-completed') === 'true';
      const checkIcon = btn.querySelector('.task-check');
      const titleEl = btn.querySelector('.task-title');

      if (isCompleted) {
        btn.setAttribute('data-completed', 'false');
        if (checkIcon) {
          checkIcon.textContent = 'radio_button_unchecked';
          checkIcon.classList.remove('text-forest-green');
          checkIcon.classList.add('text-outline');
          checkIcon.style.fontVariationSettings = '';
        }
        if (titleEl) {
          titleEl.classList.remove('line-through', 'text-on-surface-muted');
          titleEl.classList.add('text-on-surface');
        }
      } else {
        btn.setAttribute('data-completed', 'true');
        if (checkIcon) {
          checkIcon.textContent = 'check_circle';
          checkIcon.classList.remove('text-outline');
          checkIcon.classList.add('text-forest-green');
          checkIcon.style.fontVariationSettings = "'FILL' 1";
        }
        if (titleEl) {
          titleEl.classList.remove('text-on-surface');
          titleEl.classList.add('line-through', 'text-on-surface-muted');
        }
      }
      updateRemainingCount();
    });
  });
})();
