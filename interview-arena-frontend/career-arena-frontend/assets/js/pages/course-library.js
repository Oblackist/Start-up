/* Career Arena — course-library page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  // Keyboard shortcut for search
  const globalSearch = document.getElementById('global-search');
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (globalSearch) globalSearch.focus();
    }
  });

  // Course Details Data
  const courseDetails = {
    'sql-analytics': {
      provider: 'Coursera',
      title: 'Məhsul Analitikası üçün Praktik SQL',
      desc: 'Real məhsul verilənlər bazası nümunələri üzərində JOIN, qruplaşdırma, kohort təhlili və saxlama (retention) sorğularının yazılmasını öyrədir.',
      duration: '14 saat',
      lang: 'İngilis dili (EN/AZ)',
      outcomes: [
        '• Çoxcədvəlli JOIN və alt-sorğularla məhsul hunisi qurmaq',
        '• İstifadəçi saxlama (retention) və aktivlik metrikalarını hesablamaq',
        '• Texniki müsahibələrdə SQL tapşırıqlarını sərbəst izah etmək'
      ],
      prereqs: 'Əsas cədvəl anlayışı və məhsul metrikaları ilə ilkin tanışlıq.',
      roadmap: 'Mərhələ 02 — SQL və Məlumat Sorğuları (Exam Arena boşluğu: 72%)'
    },
    'excel-modeling': {
      provider: 'Udemy',
      title: 'Excel Pivot və Biznes Analizi',
      desc: 'Böyük cədvəllərlə işləmə, XLOOKUP, dinamik Pivot hesabatları və məhsul KPI panellərinin qurulmasını əhatə edir.',
      duration: '9 saat',
      lang: 'Azərbaycan dili (AZ)',
      outcomes: [
        '• Dinamik Pivot cədvəllər və kəsik filtrləri yaratmaq',
        '• XLOOKUP və şərti formulalarla məlumat birləşdirmək',
        '• Qərarvermə üçün aydın biznes cədvəlləri hazırlamaq'
      ],
      prereqs: 'İlkin Excel istifadəsi (SUM, AVERAGE, əsas cədvəl formatı).',
      roadmap: 'Mərhələ 02 — Excel və Məlumat Analizi (Exam Arena: 74%)'
    },
    'pm-strategy': {
      provider: 'edX',
      title: 'Məhsul Strategiyası və Yol Xəritəsi',
      desc: 'Məhsul vizyonunun qurulması, RICE prioritetləşdirməsi, bazar təhlili və maraqlı tərəflərlə yol xəritəsinin uzlaşdırılması.',
      duration: '28 saat',
      lang: 'İngilis dili (EN)',
      outcomes: [
        '• RICE və MoSCoW çərçivələri ilə xüsusiyyət prioritetləşdirmək',
        '• OKR və biznes təsir metrikalarını əlaqələndirmək',
        '• Rəhbərlik qarşısında məhsul strategiyasını əsaslandırmaq'
      ],
      prereqs: 'Minimum 1 il məhsul və ya layihə idarəetməsi təcrübəsi.',
      roadmap: 'Mərhələ 03 — Vəzifəyə uyğun Müsahibə Hazırlığı'
    },
    'english-b2': {
      provider: 'Coursera',
      title: 'İşgüzar İngilis Dili və Müsahibə',
      desc: 'Beynəlxalq komandalarda işgüzar ünsiyyət, texniki terminologiya və ingilis dilində davranış müsahibəsi cavabları.',
      duration: '16 saat',
      lang: 'İngilis dili (EN/AZ)',
      outcomes: [
        '• İngilis dilində peşəkar özünü təqdimat qurmaq',
        '• Görüş və müsahibələrdə aydın keçid ifadələri işlətmək',
        '• İşgüzar e-poçt və təqdimat terminologiyasını mənimsəmək'
      ],
      prereqs: 'İngilis dili B1 səviyyəsi.',
      roadmap: 'Mərhələ 01 — Fundamental Bacarıqlar (İngilis dili B1–B2)'
    },
    'stakeholder-comm': {
      provider: 'Udemy',
      title: 'Rəhbərliklə Ünsiyyət və STAR',
      desc: 'Davranış müsahibələrində STAR metodunun tətbiqi, çətin suallara strukturlaşdırılmış cavab və fikir ayrılıqlarının idarəsi.',
      duration: '7 saat',
      lang: 'Azərbaycan dili (AZ)',
      outcomes: [
        '• Hər davranış sualını 90 saniyəlik STAR strukturu ilə qurmaq',
        '• Ölçülə bilən nəticələri inandırıcı təqdim etmək',
        '• Maraqlı tərəflərlə konsensus yaratmaq'
      ],
      prereqs: 'Xüsusi ilkin şərt tələb olunmur.',
      roadmap: 'Mərhələ 03 — Video Müsahibə və STAR Strukturu'
    },
    'ab-testing': {
      provider: 'edX',
      title: 'A/B Testlər və Məhsul Eksperimentləri',
      desc: 'Fərziyyə quruculuğu, statistik əhəmiyyətlilik, konversiya optimizasiyası və eksperiment nəticələrinin şərhi.',
      duration: '18 saat',
      lang: 'İngilis dili (EN)',
      outcomes: [
        '• Düzgün nümunə ölçüsü və A/B test dizaynı qurmaq',
        '• Yanlış pozitiv nəticələrdən yayınmaq',
        '• Eksperiment hesabatlarını komandaya təqdim etmək'
      ],
      prereqs: 'Məhsul metrikaları və əsas statistika anlayışı.',
      roadmap: 'Mərhələ 04 — Karyera Hazırlığı (Data əsaslı qərarvermə)'
    }
  };

  const dProvider = document.getElementById('detail-provider');
  const dTitle = document.getElementById('detail-title');
  const dDesc = document.getElementById('detail-desc');
  const dDuration = document.getElementById('detail-duration');
  const dLang = document.getElementById('detail-lang');
  const dOutcomes = document.getElementById('detail-outcomes');
  const dPrereqs = document.getElementById('detail-prereqs');
  const dRoadmap = document.getElementById('detail-roadmap');
  const roadmapFeedback = document.getElementById('roadmap-feedback');

  document.querySelectorAll('.select-course-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const id = btn.getAttribute('data-select-course');
      const item = courseDetails[id];
      if (!item) return;
      if (dProvider) dProvider.textContent = item.provider;
      if (dTitle) dTitle.textContent = item.title;
      if (dDesc) dDesc.textContent = item.desc;
      if (dDuration) dDuration.textContent = item.duration;
      if (dLang) dLang.textContent = item.lang;
      if (dPrereqs) dPrereqs.textContent = item.prereqs;
      if (dRoadmap) dRoadmap.textContent = item.roadmap;
      if (dOutcomes) {
        dOutcomes.innerHTML = item.outcomes.map(function (o) { return '<li>' + o + '</li>'; }).join('');
      }
    });
  });

  document.querySelectorAll('.add-roadmap-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const title = btn.getAttribute('data-add-roadmap');
      const st = loadStore();
      st.courses = st.courses || { statuses: {}, addedToRoadmap: [] };
      st.courses.addedToRoadmap = st.courses.addedToRoadmap || [];
      if (st.courses.addedToRoadmap.indexOf(title) === -1) {
        st.courses.addedToRoadmap.push(title);
      }
      st.roadmap = st.roadmap || { completedCount: 5, totalCount: 12, completedKeys: [], extraTasks: [] };
      st.roadmap.extraTasks = st.roadmap.extraTasks || [];
      if (st.roadmap.extraTasks.indexOf(title) === -1) {
        st.roadmap.extraTasks.push(title);
        st.roadmap.totalCount = (st.roadmap.totalCount || 12) + 1;
      }
      st.events = st.events || [];
      st.events.unshift('Kurs Kitabxanası → "' + title + '" Yol Xəritəsinə əlavə edildi');
      saveStore(st);
      if (roadmapFeedback) {
        roadmapFeedback.textContent = '“' + title + '” İnkişaf Yol Xəritənizdəki öyrənmə planına əlavə edildi.';
        roadmapFeedback.classList.remove('hidden');
      }
    });
  });

  // Learning Tracker Live Counts
  const statusSelects = document.querySelectorAll('.course-status-select');
  const plannedEl = document.getElementById('tracker-planned-count');
  const progressEl = document.getElementById('tracker-progress-count');
  const completedEl = document.getElementById('tracker-completed-count');
  const pctEl = document.getElementById('tracker-percent');
  const barEl = document.getElementById('tracker-bar');

  function hydrateCoursesFromStore() {
    const st = loadStore();
    const statuses = (st.courses && st.courses.statuses) || {};
    statusSelects.forEach(function (sel) {
      const card = sel.closest('.course-card');
      const cid = card ? card.getAttribute('data-course-id') : null;
      if (cid && statuses[cid]) {
        sel.value = statuses[cid];
      }
    });
  }

  function updateTracker() {
    let planned = 0, progress = 0, completed = 0;
    statusSelects.forEach(function (sel) {
      if (sel.value === 'planned') planned++;
      else if (sel.value === 'progress') progress++;
      else if (sel.value === 'completed') completed++;
    });
    const total = statusSelects.length || 1;
    const pct = Math.round(((completed * 1 + progress * 0.5) / total) * 100);
    if (plannedEl) plannedEl.textContent = planned + ' kurs';
    if (progressEl) progressEl.textContent = progress + ' kurs';
    if (completedEl) completedEl.textContent = completed + ' kurs';
    if (pctEl) pctEl.textContent = pct + '%';
    if (barEl) barEl.style.width = pct + '%';
  }

  hydrateCoursesFromStore();
  updateTracker();

  statusSelects.forEach(function (sel) {
    sel.addEventListener('change', function () {
      const card = sel.closest('.course-card');
      const cid = card ? card.getAttribute('data-course-id') : null;
      const titleEl = card ? card.querySelector('h3') : null;
      const courseTitle = titleEl ? titleEl.textContent.trim() : cid;
      const st = loadStore();
      st.courses = st.courses || { statuses: {}, addedToRoadmap: [] };
      st.courses.statuses = st.courses.statuses || {};
      const prev = st.courses.statuses[cid];
      st.courses.statuses[cid] = sel.value;
      if (sel.value === 'completed' && prev !== 'completed') {
        st.user.careerReadiness = Math.min(98, (st.user.careerReadiness || 78) + 1);
        st.personalBranding = st.personalBranding || { acceptedIds: [], rejectedIds: [], score: 80, completion: 84, dynamicSuggestions: [] };
        st.personalBranding.dynamicSuggestions = st.personalBranding.dynamicSuggestions || [];
        st.personalBranding.dynamicSuggestions.unshift({
          id: 'course-' + cid + '-' + Date.now(),
          title: 'Kurs Kitabxanası: ' + courseTitle,
          detail: 'Tamamlanmış kurs və sertifikat məlumatını Dinamik CV-yə əlavə edin.'
        });
        st.events = st.events || [];
        st.events.unshift('Kurs Kitabxanası → "' + courseTitle + '" tamamlandı');
      }
      saveStore(st);
      updateTracker();
    });
  });

  // Course Filtering & Sorting
  const searchEl = document.getElementById('course-search');
  const provEl = document.getElementById('filter-provider');
  const topicEl = document.getElementById('filter-topic');
  const diffEl = document.getElementById('filter-difficulty');
  const langEl = document.getElementById('filter-language');
  const priceEl = document.getElementById('filter-price');
  const durEl = document.getElementById('filter-duration');
  const certEl = document.getElementById('filter-cert');
  const sortEl = document.getElementById('sort-courses');
  const countLabel = document.getElementById('course-count-label');
  const courseGrid = document.getElementById('course-grid');

  function applyFilters() {
    const q = (searchEl && searchEl.value || '').toLowerCase().trim();
    const prov = provEl ? provEl.value : 'all';
    const topic = topicEl ? topicEl.value : 'all';
    const diff = diffEl ? diffEl.value : 'all';
    const lang = langEl ? langEl.value : 'all';
    const price = priceEl ? priceEl.value : 'all';
    const dur = durEl ? durEl.value : 'all';
    const certOnly = certEl ? certEl.checked : false;

    const cards = Array.from(document.querySelectorAll('.course-card'));
    let visibleCount = 0;

    cards.forEach(function (card) {
      const text = card.textContent.toLowerCase();
      const hours = parseInt(card.getAttribute('data-hours') || '0', 10);
      const matchQ = !q || text.includes(q);
      const matchProv = prov === 'all' || card.getAttribute('data-provider') === prov;
      const matchTopic = topic === 'all' || card.getAttribute('data-topic') === topic;
      const matchDiff = diff === 'all' || card.getAttribute('data-difficulty') === diff;
      const matchLang = lang === 'all' || card.getAttribute('data-language') === lang;
      const matchPrice = price === 'all' || card.getAttribute('data-price') === price;
      const matchCert = !certOnly || card.getAttribute('data-cert') === 'true';
      let matchDur = true;
      if (dur === 'short') matchDur = hours < 10;
      else if (dur === 'medium') matchDur = hours >= 10 && hours <= 25;
      else if (dur === 'long') matchDur = hours > 25;

      if (matchQ && matchProv && matchTopic && matchDiff && matchLang && matchPrice && matchCert && matchDur) {
        card.classList.remove('hidden');
        visibleCount++;
      } else {
        card.classList.add('hidden');
      }
    });

    if (sortEl && sortEl.value === 'duration' && courseGrid) {
      cards.sort(function (a, b) {
        return parseInt(a.getAttribute('data-hours') || '0', 10) - parseInt(b.getAttribute('data-hours') || '0', 10);
      });
      cards.forEach(function (c) { courseGrid.appendChild(c); });
    }

    if (countLabel) countLabel.textContent = visibleCount + ' kurs göstərilir';
  }

  [searchEl, provEl, topicEl, diffEl, langEl, priceEl, durEl, certEl, sortEl].forEach(function (el) {
    if (el) el.addEventListener('input', applyFilters);
    if (el) el.addEventListener('change', applyFilters);
  });
})();
