/* Career Arena — analytics page logic.
   Shared behaviour (drawer, popover, toast, theme, search) lives in ui.js. */
(function () {
  const loadStore = CareerArenaStore.load;
  const saveStore = CareerArenaStore.save;

  const ecoState = loadStore();
  const liveReadiness = (ecoState.user && ecoState.user.careerReadiness) || 78;
  const liveExamCount = (ecoState.examArena && ecoState.examArena.completedCount) || 9;
  const liveVideoCount = (ecoState.videoInterview && ecoState.videoInterview.completedCount) || 6;
  const liveSpeakingCount = (ecoState.speakingMentor && ecoState.speakingMentor.sessions) || 24;
  const liveRoadmapDone = (ecoState.roadmap && ecoState.roadmap.completedCount) || 5;
  const liveAssessments = liveExamCount + liveVideoCount;
  const liveActivities = liveRoadmapDone + liveAssessments + liveSpeakingCount;

  // Timeframe KPI Switcher
  const kpiData = {
    '7d': { readiness: liveReadiness + '%', delta: '+2%', activities: String(Math.max(4, Math.round(liveActivities / 4))), actDelta: '+3 bu həftə', skills: '12', assessments: String(Math.max(2, Math.round(liveAssessments / 4))), hours: '6.4 s' },
    '30d': { readiness: liveReadiness + '%', delta: '+6%', activities: String(liveActivities), actDelta: '+8 bu ay', skills: '12', assessments: String(liveAssessments), hours: '6.4 s' },
    '90d': { readiness: liveReadiness + '%', delta: '+17%', activities: String(liveActivities + 52), actDelta: '+24 rüblük', skills: '12', assessments: String(liveAssessments + 11), hours: '5.8 s' }
  };

  document.getElementById('kpi-readiness').textContent = kpiData['30d'].readiness;
  document.getElementById('kpi-activities').textContent = kpiData['30d'].activities;
  document.getElementById('kpi-assessments').textContent = kpiData['30d'].assessments;

  const rangeBtns = document.querySelectorAll('.range-btn');
  rangeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const r = btn.getAttribute('data-range');
      rangeBtns.forEach(function (b) {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.className = active
          ? 'range-btn px-3 py-1.5 rounded-sm font-label text-label-sm bg-forest-green text-on-forest-green transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'range-btn px-3 py-1.5 rounded-sm font-label text-label-sm text-on-surface-muted hover:text-on-surface transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });
      const d = kpiData[r];
      document.getElementById('kpi-readiness').textContent = d.readiness;
      document.getElementById('kpi-readiness-delta').textContent = d.delta;
      document.getElementById('kpi-activities').textContent = d.activities;
      document.getElementById('kpi-activities-delta').textContent = d.actDelta;
      document.getElementById('kpi-skills').textContent = d.skills;
      document.getElementById('kpi-assessments').textContent = d.assessments;
      document.getElementById('kpi-hours').textContent = d.hours;
    });
  });

  // Skill Analytics Data & Filter
  const eaScores = (ecoState.examArena && ecoState.examArena.scores) || { english: 86, excel: 74, sql: 72, pm: 88 };
  const skills = [
    { name: 'Məhsul Strategiyası & Yol Xəritəsi', cat: 'role', score: eaScores.pm || 88, delta: '+9%', source: 'Exam Arena' },
    { name: 'Problem Həlli & Analitik Düşüncə', cat: 'role', score: (ecoState.videoInterview && ecoState.videoInterview.avgScore) || 85, delta: '+7%', source: 'Video Müsahibə' },
    { name: 'Ünsiyyət & Təqdimat Bacarıqları', cat: 'comm', score: (ecoState.speakingMentor && ecoState.speakingMentor.avgScore) || 84, delta: '+8%', source: 'Danışıq Mentoru' },
    { name: 'SQL & Data Analitikası', cat: 'tech', score: eaScores.sql || 72, delta: '+10%', source: 'Exam Arena' },
    { name: 'İngilis dili (İşgüzar Danışıq B2+)', cat: 'comm', score: eaScores.english || 86, delta: '+5%', source: 'Danışıq Mentoru' },
    { name: 'Excel & KPI Modelləşdirmə', cat: 'tech', score: eaScores.excel || 74, delta: '+6%', source: 'Kurs Kitabxanası' }
  ];

  const skillContainer = document.getElementById('skill-bars-container');
  const skillCatBtns = document.querySelectorAll('.skill-cat-btn');

  function renderSkills(cat) {
    skillContainer.innerHTML = '';
    const list = cat === 'all' ? skills : skills.filter(function (s) { return s.cat === cat; });
    list.forEach(function (s) {
      const row = document.createElement('div');
      row.className = 'p-3 rounded-lg bg-surface-page border border-outline-subtle flex flex-col gap-2';
      const barColor = s.score >= 82 ? 'bg-forest-green' : 'bg-gold-accent';
      row.innerHTML =
        '<div class="flex flex-wrap items-center justify-between gap-2">' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-label text-label-md text-on-surface">' + s.name + '</span>' +
            '<span class="px-2 py-0.5 rounded-full bg-surface border border-outline-subtle font-label text-label-sm text-on-surface-muted">' + s.source + '</span>' +
          '</div>' +
          '<div class="flex items-center gap-2">' +
            '<span class="font-label text-label-sm text-forest-green tabular-nums">' + s.delta + '</span>' +
            '<span class="font-headline text-title-md text-on-surface tabular-nums">' + s.score + '%</span>' +
          '</div>' +
        '</div>' +
        '<div class="w-full h-2 rounded-full bg-surface-muted overflow-hidden">' +
          '<div class="h-full rounded-full ' + barColor + ' transition-all duration-surface-enter" style="width: ' + s.score + '%;"></div>' +
        '</div>';
      skillContainer.appendChild(row);
    });
  }

  skillCatBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const cat = btn.getAttribute('data-skill-cat');
      skillCatBtns.forEach(function (b) {
        const active = b === btn;
        b.className = active
          ? 'skill-cat-btn px-2.5 py-1 rounded-full bg-forest-green text-on-forest-green font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'skill-cat-btn px-2.5 py-1 rounded-full bg-surface-page border border-outline-subtle text-on-surface-muted hover:text-on-surface font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });
      renderSkills(cat);
    });
  });

  renderSkills('all');

  // Historical Progress SVG Chart (Weekly / Monthly)
  const chartDatasets = {
    weekly: {
      subtitle: 'Son 6 həftə ərzində karyera hazırlığı balının artım dinamikası.',
      labels: ['Həftə 1', 'Həftə 2', 'Həftə 3', 'Həftə 4', 'Həftə 5', 'Həftə 6'],
      values: [61, 64, 68, 71, 74, liveReadiness]
    },
    monthly: {
      subtitle: 'Son 6 ay ərzində karyera hazırlığı balının artım dinamikası.',
      labels: ['İyul', 'Avq', 'Sen', 'Okt', 'Noy', 'Dek'],
      values: [48, 55, 61, 67, 72, liveReadiness]
    }
  };

  const svgChart = document.getElementById('progress-svg-chart');
  const chartSubtitle = document.getElementById('chart-subtitle');
  const periodBtns = document.querySelectorAll('.chart-period-btn');

  function renderChart(period) {
    const ds = chartDatasets[period];
    chartSubtitle.textContent = ds.subtitle;
    const w = 640;
    const h = 220;
    const padL = 42;
    const padR = 24;
    const padT = 20;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const minV = 40;
    const maxV = 100;

    let gridLines = '';
    [40, 60, 80, 100].forEach(function (val) {
      const y = padT + plotH - ((val - minV) / (maxV - minV)) * plotH;
      gridLines += '<line x1="' + padL + '" y1="' + y + '" x2="' + (w - padR) + '" y2="' + y + '" stroke="#DDE4E0" stroke-dasharray="4 4" />';
      gridLines += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" fill="#414846" font-size="11" font-family="Radio Canada Big, sans-serif">' + val + '%</text>';
    });

    const coords = ds.values.map(function (val, idx) {
      const x = padL + (idx / (ds.values.length - 1)) * plotW;
      const y = padT + plotH - ((val - minV) / (maxV - minV)) * plotH;
      return { x: x, y: y, val: val, label: ds.labels[idx] };
    });

    const linePath = coords.map(function (c, i) { return (i === 0 ? 'M' : 'L') + c.x + ' ' + c.y; }).join(' ');
    const areaPath = linePath + ' L ' + coords[coords.length - 1].x + ' ' + (padT + plotH) + ' L ' + coords[0].x + ' ' + (padT + plotH) + ' Z';

    let pointsMarkup = '';
    coords.forEach(function (c) {
      pointsMarkup +=
        '<circle cx="' + c.x + '" cy="' + c.y + '" r="5" fill="#2F5D50" stroke="#FFFFFF" stroke-width="2" />' +
        '<text x="' + c.x + '" y="' + (c.y - 10) + '" text-anchor="middle" fill="#161D1B" font-size="11" font-weight="600" font-family="Radio Canada Big, sans-serif">' + c.val + '%</text>' +
        '<text x="' + c.x + '" y="' + (h - 10) + '" text-anchor="middle" fill="#414846" font-size="11" font-family="Radio Canada Big, sans-serif">' + c.label + '</text>';
    });

    svgChart.innerHTML =
      gridLines +
      '<path d="' + areaPath + '" fill="#ECF2EE" opacity="0.85" />' +
      '<path d="' + linePath + '" fill="none" stroke="#2F5D50" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />' +
      pointsMarkup;
  }

  periodBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const p = btn.getAttribute('data-period');
      periodBtns.forEach(function (b) {
        const active = b === btn;
        b.setAttribute('aria-selected', String(active));
        b.className = active
          ? 'chart-period-btn px-3 py-1 rounded-sm font-label text-label-sm bg-forest-green text-on-forest-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green'
          : 'chart-period-btn px-3 py-1 rounded-sm font-label text-label-sm text-on-surface-muted hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-green';
      });
      renderChart(p);
    });
  });

  renderChart('weekly');
})();
