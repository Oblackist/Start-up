/* Career Arena — notifications page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {

  function showToast(msg) { CareerArenaUI.toast(msg, 'success'); }

  // Mock Notifications Data
  const notifications = [
    {
      id: 'n-1',
      category: 'Qiymətləndirmələr',
      icon: 'quiz',
      priority: 'high',
      read: false,
      date: 'Bu gün, 14:20',
      title: 'Tövsiyə olunan qiymətləndirmə: SQL & Data Analitikası',
      message: 'Əvvəlki 72% nəticənizi 82%+ səviyyəsinə yüksəltmək üçün 15 dəqiqəlik praktiki sınaq hazırdır.',
      actionLabel: 'Testə başla',
      actionHref: 'exam-arena-preview.html'
    },
    {
      id: 'n-2',
      category: 'Müsahibələr',
      icon: 'videocam',
      priority: 'high',
      read: false,
      date: 'Bu gün, 11:05',
      title: 'Video Müsahibə nəticəniz hazırdır (82/100)',
      message: 'Aren ilə davranış sualları simulyasiyası üzrə ətraflı rəy və nitq təhlili dərc olundu.',
      actionLabel: 'Nəticəyə bax',
      actionHref: 'video-interview.html'
    },
    {
      id: 'n-3',
      category: 'Öyrənmə',
      icon: 'route',
      priority: 'normal',
      read: false,
      date: 'Dünən, 18:40',
      title: 'Yol Xəritəsi xatırlatması: Mərhələ 02 — KPI Modelləşdirmə',
      message: 'Bu həftəki planınıza əsasən 1 aktiv tapşırığınız tamamlanma gözləyir.',
      actionLabel: 'Plana keç',
      actionHref: 'roadmap.html'
    },
    {
      id: 'n-4',
      category: 'Karyera tövsiyələri',
      icon: 'auto_awesome',
      priority: 'normal',
      read: false,
      date: '08 Dekabr, 16:15',
      title: 'Yeni bacarıq tövsiyəsi: A/B Test Dizaynı',
      message: 'Hədəf Baş Məhsul Meneceri vakansiyalarının 84%-i bu bacarığı tələb edir. Uyğun kurs seçildi.',
      actionLabel: 'Kursa bax',
      actionHref: 'course-library.html'
    },
    {
      id: 'n-5',
      category: 'Karyera tövsiyələri',
      icon: 'person_pin',
      priority: 'normal',
      read: true,
      date: '06 Dekabr, 10:30',
      title: 'Dinamik CV üçün 4 yeni yeniləmə təklifi',
      message: 'Bitirilmiş kurslar və Exam Arena ballarınız orijinal CV-yə toxunmadan təsdiq gözləyir.',
      actionLabel: 'CV-ni yoxla',
      actionHref: 'personal-branding.html'
    },
    {
      id: 'n-6',
      category: 'Öyrənmə',
      icon: 'record_voice_over',
      priority: 'normal',
      read: true,
      date: '04 Dekabr, 15:00',
      title: 'İngilis dili B2+ danışıq məşqi xatırlatması',
      message: 'Texniki terminlərin spontan istifadəsini gücləndirmək üçün 10 dəqiqəlik sessiya tövsiyə olunur.',
      actionLabel: 'Məşqə başla',
      actionHref: 'speaking-mentor.html'
    },
    {
      id: 'n-7',
      category: 'Sistem bildirişləri',
      icon: 'verified_user',
      priority: 'normal',
      read: true,
      date: '01 Dekabr, 09:00',
      title: 'Orijinal CV (v1.0) təhlükəsiz şəkildə saxlanılır',
      message: 'Sistem avtomatik yeniləmə etmir; bütün dəyişikliklər yalnız sizin təsdiqinizlə tətbiq olunur.',
      actionLabel: 'Profilə bax',
      actionHref: 'personal-branding.html'
    }
  ];

  let activeStatus = 'all';
  let activeCategory = 'all';
  let searchQuery = '';

  const listEl = document.getElementById('notifications-list');
  const emptyEl = document.getElementById('empty-state');

  function updateCounts() {
    const unreadCount = notifications.filter(function (n) { return !n.read; }).length;
    const readCount = notifications.filter(function (n) { return n.read; }).length;
    const priorityUnread = notifications.filter(function (n) { return !n.read && n.priority === 'high'; }).length;

    document.getElementById('count-all').textContent = String(notifications.length);
    document.getElementById('count-unread').textContent = String(unreadCount);
    document.getElementById('count-read').textContent = String(readCount);
    document.getElementById('hero-unread-count').textContent = String(unreadCount);
    document.getElementById('hero-priority-count').textContent = String(priorityUnread);

    const dot = document.getElementById('topbar-unread-dot');
    if (dot) dot.classList.toggle('hidden', unreadCount === 0);
  }

  function renderNotifications() {
    const filtered = notifications.filter(function (n) {
      if (activeStatus === 'unread' && n.read) return false;
      if (activeStatus === 'read' && !n.read) return false;
      if (activeCategory !== 'all' && n.category !== activeCategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!n.title.toLowerCase().includes(q) && !n.message.toLowerCase().includes(q) && !n.category.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });

    listEl.innerHTML = '';
    if (filtered.length === 0) {
      emptyEl.classList.remove('hidden');
      return;
    }
    emptyEl.classList.add('hidden');

    filtered.forEach(function (n) {
      const card = document.createElement('article');
      const isHigh = n.priority === 'high' && !n.read;
      card.className = 'p-gutter-md rounded-lg border transition-colors duration-state-change flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md ' +
        (isHigh ? 'bg-surface border-gold-accent shadow-sm' :
         !n.read ? 'bg-surface border-forest-green/40' : 'bg-surface-page/70 border-outline-subtle');

      const priorityBadge = n.priority === 'high'
        ? '<span class="px-2 py-0.5 rounded-full bg-gold-container text-on-gold-container font-label text-label-sm">Vacib</span>'
        : '';

      const unreadDot = !n.read
        ? '<span class="w-2 h-2 rounded-full bg-forest-green shrink-0" aria-label="Oxunmamış"></span>'
        : '';

      card.innerHTML =
        '<div class="flex items-start gap-3 min-w-0 flex-1">' +
          '<div class="w-10 h-10 rounded-lg ' + (isHigh ? 'bg-gold-container text-on-gold-container' : 'bg-surface-subtle text-forest-green') + ' flex items-center justify-center shrink-0">' +
            '<span class="material-symbols-outlined text-[20px]" aria-hidden="true">' + n.icon + '</span>' +
          '</div>' +
          '<div class="flex flex-col gap-1 min-w-0">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              unreadDot +
              '<span class="px-2 py-0.5 rounded-full bg-surface border border-outline-subtle font-label text-label-sm text-on-surface-muted">' + n.category + '</span>' +
              priorityBadge +
              '<span class="font-body text-body-sm text-on-surface-muted">' + n.date + '</span>' +
            '</div>' +
            '<h3 class="font-title text-title-md text-on-surface">' + n.title + '</h3>' +
            '<p class="font-body text-body-sm text-on-surface-muted text-pretty">' + n.message + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">' +
          '<a href="' + n.actionHref + '" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-forest-green hover:bg-forest-green-hover text-on-forest-green font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">' +
            '<span>' + n.actionLabel + '</span>' +
            '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">arrow_forward</span>' +
          '</a>' +
          '<button type="button" data-toggle-read="' + n.id + '" class="toggle-read-btn px-2.5 py-1 rounded-sm text-on-surface-muted hover:text-on-surface hover:bg-surface font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green">' +
            (n.read ? 'Oxunmamış et' : 'Oxunmuş et') +
          '</button>' +
        '</div>';

      listEl.appendChild(card);
    });
  }

  // Toggle read/unread per item
  listEl.addEventListener('click', function (e) {
    const btn = e.target.closest('.toggle-read-btn');
    if (!btn) return;
    const id = btn.getAttribute('data-toggle-read');
    const item = notifications.find(function (n) { return n.id === id; });
    if (item) {
      item.read = !item.read;
      updateCounts();
      renderNotifications();
    }
  });

  // Mark all as read
  document.getElementById('mark-all-read-btn').addEventListener('click', function () {
    notifications.forEach(function (n) { n.read = true; });
    updateCounts();
    renderNotifications();
    showToast('Bütün bildirişlər oxunmuş kimi qeyd edildi.');
  });

  // Status filter tabs
  const statusBtns = document.querySelectorAll('.status-filter-btn');
  statusBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeStatus = btn.getAttribute('data-status-filter');
      statusBtns.forEach(function (b) {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.className = active
          ? 'status-filter-btn px-3 py-1.5 rounded-sm font-label text-label-sm bg-forest-green text-on-forest-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'status-filter-btn px-3 py-1.5 rounded-sm font-label text-label-sm text-on-surface-muted hover:text-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });
      renderNotifications();
    });
  });

  // Category filter pills
  const catBtns = document.querySelectorAll('.cat-filter-btn');
  catBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeCategory = btn.getAttribute('data-cat-filter');
      catBtns.forEach(function (b) {
        const active = b === btn;
        b.className = active
          ? 'cat-filter-btn px-3 py-1.5 rounded-full bg-forest-green text-on-forest-green font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'cat-filter-btn px-3 py-1.5 rounded-full bg-surface-page border border-outline-subtle text-on-surface-muted hover:text-on-surface font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });
      renderNotifications();
    });
  });

  // Search input
  const searchInput = document.getElementById('notif-search');
  if (searchInput) {
    searchInput.addEventListener('input', function (e) {
      searchQuery = e.target.value.trim();
      renderNotifications();
    });
  }

  // Reset filters from empty state
  document.getElementById('reset-filters-btn').addEventListener('click', function () {
    activeStatus = 'all';
    activeCategory = 'all';
    searchQuery = '';
    if (searchInput) searchInput.value = '';
    statusBtns[0].click();
    catBtns[0].click();
  });

  // Notification preference toggles
  document.querySelectorAll('.pref-toggle').forEach(function (chk) {
    chk.addEventListener('change', function () {
      showToast('Bildiriş tənzimləmələri yeniləndi.');
    });
  });

  updateCounts();
  renderNotifications();
})();
