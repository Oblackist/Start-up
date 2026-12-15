/* Shared UI behaviour: toasts, theme toggle, working module search, [data-nav] buttons,
   inert-link guard, notification popover, mobile drawer, Ctrl/Cmd+K. No backend calls. */
(function(){
  'use strict';
  var live=document.createElement('div');
  live.id='toast-region';live.setAttribute('role','status');live.setAttribute('aria-live','polite');
  document.body.appendChild(live);

  function toast(msg,kind){
    var el=document.createElement('div');
    el.className='ca-toast'+(kind?' ca-toast--'+kind:'');
    if(kind==='success'){
      var ic=document.createElement('span');ic.className='material-symbols-outlined ca-toast__icon';
      ic.setAttribute('aria-hidden','true');ic.textContent='check_circle';el.appendChild(ic);
    }
    var tx=document.createElement('span');tx.textContent=msg;el.appendChild(tx);
    live.appendChild(el);
    requestAnimationFrame(function(){el.classList.add('is-in');});
    setTimeout(function(){el.classList.remove('is-in');setTimeout(function(){el.remove();},200);},3600);
  }
  window.CareerArenaUI={toast:toast};

  /* ---------- Current user bindings ----------
     Elements marked data-user-name / -initials / -first-name / -headline / -avatar,
     and inputs marked data-user-name-input / data-user-email-input, are filled from
     CareerArenaStore.load().user (later: GET /api/me). */
  (function(){
    var st=window.CareerArenaStore&&window.CareerArenaStore.load();
    var u=st&&st.user;if(!u||!u.name)return;
    var parts=u.name.trim().split(/\s+/);
    var initials=(parts[0][0]||'')+(parts.length>1?parts[parts.length-1][0]:'');
    function each(sel,fn){Array.prototype.forEach.call(document.querySelectorAll(sel),fn);}
    each('[data-user-name]',function(e){e.textContent=u.name;});
    each('[data-user-first-name]',function(e){e.textContent=parts[0];});
    each('[data-user-initials]',function(e){e.textContent=initials.toLocaleUpperCase('az');});
    each('[data-user-headline]',function(e){if(u.headline)e.textContent=u.headline;});
    each('[data-user-avatar]',function(e){e.setAttribute('aria-label',u.name+' profil nişanı');});
    each('[data-user-name-input]',function(e){e.value=u.name;});
    each('[data-user-email-input]',function(e){e.value=u.email||'';});
  })();

  /* ---------- Mobile sidebar drawer ---------- */
  (function(){
    var sidebar=document.getElementById('app-sidebar'),backdrop=document.getElementById('sidebar-backdrop');
    var openBtn=document.getElementById('sidebar-open-btn'),closeBtn=document.getElementById('sidebar-close-btn');
    if(!sidebar||!backdrop)return;
    function open(){sidebar.classList.remove('-translate-x-full');backdrop.classList.remove('hidden');}
    function close(){sidebar.classList.add('-translate-x-full');backdrop.classList.add('hidden');}
    if(openBtn)openBtn.addEventListener('click',open);
    if(closeBtn)closeBtn.addEventListener('click',close);
    backdrop.addEventListener('click',close);
  })();

  /* ---------- Notifications popover ---------- */
  (function(){
    var btn=document.getElementById('notifications-btn'),pop=document.getElementById('notifications-popover');
    if(!btn||!pop)return;
    btn.addEventListener('click',function(e){
      e.stopPropagation();
      var nowHidden=pop.classList.toggle('hidden');
      btn.setAttribute('aria-expanded',String(!nowHidden));
    });
    document.addEventListener('click',function(e){
      if(!pop.contains(e.target)&&!btn.contains(e.target)){pop.classList.add('hidden');btn.setAttribute('aria-expanded','false');}
    });
  })();

  /* ---------- Ctrl/Cmd + K focuses the search ---------- */
  document.addEventListener('keydown',function(e){
    if((e.metaKey||e.ctrlKey)&&e.key&&e.key.toLowerCase()==='k'){
      var i=document.getElementById('global-search');
      if(i){e.preventDefault();i.focus();}
    }
  });

  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-nav]');
    if(b){e.preventDefault();location.href=b.getAttribute('data-nav');return;}
    var a=e.target.closest('a[href="#"]');
    if(a){e.preventDefault();toast('Bu bölmə tezliklə əlavə olunacaq.','info');}
  });

  /* ---------- Theme (light / dark) ---------- */
  var THEME_KEY='career_arena_theme';
  function isDark(){return document.documentElement.classList.contains('dark');}
  function applyTheme(t){
    document.documentElement.classList.toggle('dark',t==='dark');
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#0F1513':'#2F5D50');
    try{localStorage.setItem(THEME_KEY,t);}catch(e){}
    paintToggle();
  }
  var tbtn;
  function paintToggle(){
    if(!tbtn)return;var d=isDark();
    tbtn.setAttribute('aria-pressed',String(d));
    tbtn.setAttribute('aria-label',d?'İşıqlı rejimə keç':'Qaranlıq rejimə keç');
    tbtn.title=d?'İşıqlı rejim':'Qaranlıq rejim';
    tbtn.querySelector('.material-symbols-outlined').textContent=d?'light_mode':'dark_mode';
  }
  function mountToggle(){
    tbtn=document.createElement('button');tbtn.type='button';tbtn.id='theme-toggle';
    tbtn.className='inline-flex items-center justify-center w-10 h-10 rounded bg-surface border border-outline-subtle text-on-surface hover:bg-surface-subtle shrink-0';
    tbtn.innerHTML='<span class="material-symbols-outlined text-[20px]" aria-hidden="true">dark_mode</span>';
    tbtn.addEventListener('click',function(){applyTheme(isDark()?'light':'dark');});
    var slot=document.querySelector('[data-theme-slot]');
    var nb=document.getElementById('notifications-btn');
    if(slot)slot.appendChild(tbtn);
    else if(nb&&nb.parentElement)nb.parentElement.parentElement.insertBefore(tbtn,nb.parentElement);
    else{var h=document.querySelector('header');if(h)h.appendChild(tbtn);}
    paintToggle();
  }
  mountToggle();

  /* ---------- Module search (real, local) ---------- */
  var MODULES=[
    ['İdarə paneli','dashboard.html','ümumi baxış plan növbəti addım dashboard'],
    ['CV Analizatoru','cv-analyzer.html','cv rezume ats təhlil bacarıq'],
    ['Karyera Uyğunluğu','career-matching.html','vakansiya iş uyğunluq karyera hədəf'],
    ['İnkişaf Planı','roadmap.html','yol xəritəsi plan tapşırıq mərhələ'],
    ['Danışıq Mentoru','speaking-mentor.html','danışıq nitq tələffüz ingilis ünsiyyət'],
    ['AI Video Müsahibə','video-interview.html','müsahibə video sual cavab'],
    ['Özünəinam və Davranış Məşqi','video-interview.html#soft','özünəinam davranış komanda liderlik utancaq sosial star'],
    ['Kurs Kitabxanası','course-library.html','kurs təlim sertifikat öyrən'],
    ['Şəxsi Brendinq','personal-branding.html','brend profil linkedin dinamik cv'],
    ['Analitika','analytics.html','statistika nəticə performans irəliləyiş'],
    ['Exam Arena','__exam__','imtahan test sual hazırlıq'],
    ['Bildirişlər','notifications.html','xəbərdarlıq mesaj'],
    ['Ayarlar','settings.html','profil hesab şifrə mətn ölçüsü']
  ];
  function norm(s){return s.toLowerCase().replace(/ə/g,'e').replace(/ı/g,'i').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ç/g,'c').replace(/ğ/g,'g');}
  var input=document.getElementById('global-search');
  if(input){
    var isMac=/Mac|iPhone|iPad/.test(navigator.platform||'');
    var hint=input.parentElement.querySelector('.font-mono');if(hint)hint.textContent=isMac?'⌘K':'Ctrl K';
    var box=document.createElement('div');box.id='search-results';box.setAttribute('role','listbox');
    box.className='hidden absolute left-0 right-0 top-full mt-2 bg-surface border border-outline-subtle rounded-lg shadow-[0_10px_30px_-5px_rgba(22,29,27,0.18)] p-1 z-30';
    input.parentElement.appendChild(box);
    input.setAttribute('autocomplete','off');
    function render(q){
      var n=norm(q.trim());box.innerHTML='';
      if(!n){box.classList.add('hidden');return;}
      var hits=MODULES.filter(function(m){return norm(m[0]+' '+m[2]).indexOf(n)>-1;}).slice(0,6);
      if(!hits.length){box.innerHTML='<p class="px-3 py-2 font-body text-body-sm text-on-surface-muted">Heç nə tapılmadı</p>';}
      hits.forEach(function(m,i){
        var a=document.createElement('a');a.setAttribute('role','option');
        a.className='block px-3 py-2 rounded font-body text-body-md text-on-surface hover:bg-surface-subtle';
        a.textContent=m[0];
        if(m[1]==='__exam__'){a.href='exam-arena-preview.html';a.setAttribute('data-exam-arena-link','');}else a.href=m[1];
        box.appendChild(a);
      });
      box.classList.remove('hidden');
    }
    input.addEventListener('input',function(){render(input.value);});
    input.addEventListener('keydown',function(e){
      if(e.key==='Enter'){var f=box.querySelector('a');if(f){e.preventDefault();f.click();}}
      if(e.key==='Escape'){box.classList.add('hidden');input.blur();}
    });
    document.addEventListener('click',function(e){if(!input.parentElement.contains(e.target))box.classList.add('hidden');});
  }

  var pop=document.getElementById('notifications-popover');
  if(pop&&!pop.querySelector('[data-all-notifs]')){
    var l=document.createElement('a');l.href='notifications.html';l.setAttribute('data-all-notifs','');
    l.className='block text-center pt-3 mt-2 border-t border-outline-subtle font-label text-label-md text-forest-green hover:underline';
    l.textContent='Bütün bildirişlərə bax';pop.appendChild(l);
  }
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){var c=document.getElementById('sidebar-close-btn');var s=document.getElementById('app-sidebar');
      if(c&&s&&!s.classList.contains('-translate-x-full')&&getComputedStyle(c).display!=='none')c.click();}
  });
})();
