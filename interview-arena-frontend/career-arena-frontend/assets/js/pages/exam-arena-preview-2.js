/* Career Arena — exam-arena-preview-2 page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const overlay = document.getElementById('sso-return-overlay');
  const bar = document.getElementById('sso-return-progress');
  const cancelBtn = document.getElementById('sso-return-cancel');
  const nowBtn = document.getElementById('sso-return-now');
  let timer = null;
  let targetHref = 'dashboard.html';

  function go() {
    if (timer) clearTimeout(timer);
    window.location.href = targetHref;
  }

  document.querySelectorAll('[data-interview-arena-return="true"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      targetHref = link.getAttribute('href') || 'dashboard.html';
      if (overlay) {
        overlay.classList.remove('hidden');
        if (bar) {
          bar.style.width = '35%';
          setTimeout(function () { bar.style.width = '100%'; }, 120);
        }
        timer = setTimeout(go, 1100);
      } else {
        go();
      }
    });
  });

  if (cancelBtn && overlay) {
    cancelBtn.addEventListener('click', function () {
      if (timer) clearTimeout(timer);
      overlay.classList.add('hidden');
    });
  }
  if (nowBtn) nowBtn.addEventListener('click', go);
})();
