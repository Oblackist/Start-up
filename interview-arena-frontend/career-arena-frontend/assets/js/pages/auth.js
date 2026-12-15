/* Career Arena — login / register / forgot-password logic.
   All network access goes through CareerArenaApi (assets/js/api.js). In mock mode the calls
   succeed locally so the flow can be demonstrated; in live mode the backend decides. */
(function () {
  'use strict';
  var form = document.querySelector('[data-auth-form]');
  if (!form) return;
  var kind = form.getAttribute('data-auth-form');
  var errBox = document.getElementById('auth-error');
  var submit = form.querySelector('button[type="submit"]');
  var label = submit.textContent;

  function showError(msg) { errBox.textContent = msg; errBox.classList.remove('hidden'); }
  function clearError() { errBox.classList.add('hidden'); errBox.textContent = ''; }
  function val(id) { var el = form.elements[id]; return el ? el.value.trim() : ''; }

  var MESSAGES = {
    INVALID_CREDENTIALS: 'E-poçt və ya şifrə yanlışdır.',
    EMAIL_TAKEN: 'Bu e-poçt ilə hesab artıq mövcuddur.',
    NETWORK: 'Şəbəkə xətası. Bağlantını yoxlayıb yenidən cəhd et.',
    TIMEOUT: 'Sorğu çox uzandı. Bir az sonra yenidən cəhd et.'
  };

  /** Keeps the signed-in person's basic profile in the browser store until /api/me is wired. */
  function rememberUser(patch) {
    var st = CareerArenaStore.load();
    st.user = Object.assign({}, st.user, patch);
    CareerArenaStore.save(st);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearError();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    submit.disabled = true; submit.textContent = 'Gözləyin...';

    var call;
    if (kind === 'login') call = CareerArenaApi.auth.login({ email: val('email'), password: val('password') });
    else if (kind === 'register') call = CareerArenaApi.auth.register({ name: val('name'), email: val('email'), password: val('password'), consent: true });
    else call = CareerArenaApi.auth.forgotPassword({ email: val('email') });

    call.then(function () {
      if (kind === 'forgot') {
        form.innerHTML = '<p class="font-body text-body-md text-on-surface">Əgər bu e-poçt qeydiyyatlıdırsa, bərpa təlimatı göndərildi.</p>';
        return;
      }
      if (kind === 'register') rememberUser({ name: val('name'), email: val('email') });
      else rememberUser({ email: val('email') });
      location.href = 'dashboard.html';
    }).catch(function (err) {
      showError(MESSAGES[err.code] || err.message || 'Xəta baş verdi. Yenidən cəhd et.');
      submit.disabled = false; submit.textContent = label;
    });
  });
})();
