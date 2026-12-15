/* Career Arena — settings page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {

  function showToast(msg) { CareerArenaUI.toast(msg, 'success'); }

  // Text Size Segmented Buttons
  const textSizeBtns = document.querySelectorAll('.js-size-btn');
  textSizeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      textSizeBtns.forEach(function (b) {
        const active = b === btn;
        b.className = active
          ? 'js-size-btn px-3 py-2 rounded bg-forest-green text-on-forest-green font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'js-size-btn px-3 py-2 rounded bg-surface-page border border-outline-subtle text-on-surface-muted hover:text-on-surface font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });
      showToast('Mətn ölçüsü tərcihi yeniləndi.');
    });
  });

  // Save / Cancel Buttons
  ['save-top-btn', 'save-bottom-btn'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', function () {
      showToast('Bütün ayarlarınız uğurla yadda saxlanıldı.');
    });
  });
  ['cancel-top-btn', 'cancel-bottom-btn'].forEach(function (id) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', function () {
      showToast('Dəyişikliklər ləğv edildi.');
    });
  });

  const photoBtn = document.getElementById('change-photo-btn');
  if (photoBtn) {
    photoBtn.addEventListener('click', function () {
      showToast('Profil nişanı hazırda neytral AM formatında qorunur.');
    });
  }

  // Account Action Confirmation Modal
  const confirmModal = document.getElementById('confirm-modal');
  const confirmTitle = document.getElementById('confirm-modal-title');
  const confirmBody = document.getElementById('confirm-modal-body');
  const proceedBtn = document.getElementById('proceed-confirm-btn');
  let currentAction = '';

  const actionDialogs = {
    password: {
      title: 'Şifrəni dəyişdir',
      body: 'E-poçt ünvanınıza (' + ((CareerArenaStore.load().user || {}).email || 'qeydiyyatlı ünvan') + ') şifrə yeniləmə təlimatı göndərilsin?',
      btnText: 'Göndər',
      btnClass: 'px-5 py-2 rounded bg-forest-green hover:bg-forest-green-hover text-on-forest-green font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green',
      toast: 'Şifrə yeniləmə sorğusu qeydə alındı.'
    },
    signout: {
      title: 'Hesabdan çıxış',
      body: 'Aktiv Interview Arena sessiyasından çıxmaq istədiyinizə əminsiniz?',
      btnText: 'Çıxış et',
      btnClass: 'px-5 py-2 rounded bg-forest-green hover:bg-forest-green-hover text-on-forest-green font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green',
      toast: 'Çıxış sorğusu qeydə alındı.'
    },
    delete: {
      title: 'Hesabı həmişəlik sil',
      body: 'Diqqət: Bütün CV analizləri, Yol Xəritəsi, Exam Arena və Video Müsahibə nəticələriniz geri qaytarılmadan silinəcək.',
      btnText: 'Bəli, hesabı sil',
      btnClass: 'px-5 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error',
      toast: 'Hesab silmə sorğusu dayandırıldı.'
    }
  };

  document.querySelectorAll('.account-action-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentAction = btn.getAttribute('data-confirm-action');
      const cfg = actionDialogs[currentAction];
      if (!cfg) return;
      confirmTitle.textContent = cfg.title;
      confirmBody.textContent = cfg.body;
      proceedBtn.textContent = cfg.btnText;
      proceedBtn.className = cfg.btnClass;
      confirmModal.classList.remove('hidden');
    });
  });

  ['close-confirm-btn', 'cancel-confirm-btn'].forEach(function (id) {
    document.getElementById(id).addEventListener('click', function () {
      confirmModal.classList.add('hidden');
    });
  });

  proceedBtn.addEventListener('click', function () {
    confirmModal.classList.add('hidden');
    if (actionDialogs[currentAction]) {
      showToast(actionDialogs[currentAction].toast);
      if (currentAction === 'signout') {
        CareerArenaApi.auth.logout().catch(function () {}).then(function () {
          setTimeout(function () { location.href = 'login.html'; }, 900);
        });
      }
    }
  });
})();
