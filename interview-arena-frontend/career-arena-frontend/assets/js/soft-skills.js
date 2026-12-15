/* Davranış və özünəinam məşqi — video-interview.html üçün əlavə.
   Cavabları AI qiymətləndirmir: istifadəçi özünü qiymətləndirir (STAR yoxlama siyahısı + 1–5 arxayınlıq şkalası).
   Nəticə brauzer store-da saxlanılır (softSkills.sessions). */
(function(){
  'use strict';
  var qText=document.getElementById('vi-question-text');
  var setup=document.getElementById('vi-setup');
  var room=document.getElementById('vi-room');
  var enter=document.getElementById('enter-room-btn');
  var nextBtn=document.getElementById('next-question-btn');
  var endBtn=document.getElementById('end-interview-btn');
  var results=document.getElementById('vi-results');
  if(!qText||!setup||!room||!enter||!results)return;

  var STAR=['Situasiya','Tapşırıq','Hərəkət','Nəticə'];
  var CONF=['Çox narahat','Narahat','Orta','Rahat','Çox arxayın'];
  var FOCUS={
    gentle:{label:'Rahat başlanğıc',hint:'Sosial mühitdə özünü narahat hiss edənlər üçün. Qısa, təzyiqsiz suallar.',
      tip:'Cavabdan əvvəl 4 saniyə nəfəs alın, 6 saniyə verin. Bir-iki cümlə də kifayətdir.',
      q:['Adınızı və nə ilə maraqlandığınızı bir-iki cümlə ilə deyin.','Sizi ən çox həvəsləndirən iş və ya fəaliyyət hansıdır?','Yaxşı keçən bir iş və ya təhsil təcrübənizdən danışın.','Yeni insanlarla tanış olmağı özünüz üçün necə asanlaşdırırsınız?','Növbəti 3 ayda iş mühitində hansı kiçik sosial bacarığı inkişaf etdirmək istərdiniz?']},
    confidence:{label:'Özünəinam',hint:'Özünütəqdimat, nailiyyətlər və çətin suallara arxayın cavab.',
      tip:'Fikrinizi “biz” yox, “mən” ilə deyin: sizin şəxsi töhfəniz dinləyiciyə aydın olmalıdır.',
      q:['Özünüzü bir dəqiqəyə təqdim edin: nə işlə məşğulsunuz və hansı sahədə güclüsünüz?','Peşə həyatında ən çox qürur duyduğunuz nailiyyəti danışın. Burada sizin şəxsi payınız nə idi?','Cavabını dəqiq bilmədiyiniz bir sual verildi. Necə davranardınız?','Komandada və ya rəhbərinizlə razılaşmadığınız fikri necə səsləndirmisiniz?','Uğursuz nəticə ilə bitən bir təcrübənizi və ondan çıxardığınız dərsi izah edin.']},
    team:{label:'Komanda işi',hint:'Əməkdaşlıq, fərqli fikirlər və konfliktlərin həlli.',
      tip:'“Hərəkət” hissəsində konkret nə etdiyinizi deyin, komandanın ümumi işini yox.',
      q:['Komandada adətən hansı rolu üstlənirsiniz və niyə?','Fərqli düşüncə tərzinə malik iş yoldaşı ilə işlədiyiniz bir hal.','Komanda üzvü öz işini vaxtında yerinə yetirmədikdə nə etdiniz?','Komandanın uğuruna töhfənizi ən çox hiss etdiyiniz an.','İki tərəf arasındakı gərginliyin həllində necə iştirak etmisiniz?']},
    leader:{label:'Liderlik',hint:'Təşəbbüs, qərar vermə və məsuliyyət.',
      tip:'Liderlik vəzifə deyil, davranışdır: insanları necə istiqamətləndirdiyinizi göstərin.',
      q:['Rəsmi vəzifəniz olmadan insanları istiqamətləndirdiyiniz bir hal.','Qeyri-müəyyənlik şəraitində çətin qərarı necə verdiniz?','Komandanı motivasiya etdiyiniz və ya zəif nəticəni düzəltdiyiniz bir hal.','Səhv qərarın məsuliyyətini necə üzərinizə götürdünüz?','Dəyişiklik zamanı komandanı necə apardınız?']}
  };
  var ORDER=['gentle','confidence','team','leader'];

  var S={active:false,focus:'confidence',pre:null,idx:0,ans:[]};
  var orig={q:qText.textContent,tip:qText.nextElementSibling?qText.nextElementSibling.textContent:'',
    label:(document.getElementById('question-progress-label')||{}).textContent,
    bar:(document.getElementById('question-progress-bar')||{style:{}}).style.width};
  var ACTIVE='setup-chip p-3 rounded-md border-2 border-forest-green bg-surface-subtle font-label text-label-md text-forest-green';
  var IDLE='setup-chip p-3 rounded-md border border-outline-subtle bg-surface-page font-label text-label-md text-on-surface hover:border-forest-green';

  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function rd(){return window.CareerArenaStore.read()||{};}

  /* ---- 1. chip in "Müsahibə növü" ---- */
  var typeChips=setup.querySelectorAll('[data-setup-group="type"]');
  var grid=typeChips[0]&&typeChips[0].parentElement;
  var chip=document.createElement('button');
  chip.type='button';chip.id='soft-chip';chip.setAttribute('data-setup-group','type');chip.className=IDLE+' transition-colors duration-state-change';
  chip.textContent='Davranış və özünəinam';
  if(grid){grid.className='grid grid-cols-2 gap-gutter-sm';grid.appendChild(chip);}

  /* ---- 2. setup panel ---- */
  var panel=document.createElement('div');
  panel.id='soft-setup';panel.className='hidden p-gutter-lg rounded-lg bg-primary-tint border border-outline-subtle flex-col gap-gutter-md';
  panel.innerHTML=
    '<div><h3 class="font-headline text-headline-sm text-on-surface">Davranış və özünəinam məşqi</h3>'+
    '<p class="font-body text-body-md text-on-surface-muted mt-1">Bu məşqdə cavabları süni intellekt yox, siz özünüz qiymətləndirirsiniz. Məqsəd mükəmməl cavab yox, rahat danışmaq vərdişidir. İstənilən sualı keçə bilərsiniz.</p></div>'+
    '<div class="flex flex-col gap-2"><span class="font-title text-title-md text-on-surface">Fokus seçin</span>'+
    '<div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm" id="soft-focus">'+ORDER.map(function(k){
      return '<button type="button" data-soft-focus="'+k+'" class="'+(k==='confidence'?ACTIVE:IDLE)+' text-left flex flex-col gap-1"><span>'+esc(FOCUS[k].label)+'</span><span class="font-body text-body-sm font-normal text-on-surface-muted">'+esc(FOCUS[k].hint)+'</span></button>';}).join('')+'</div></div>'+
    '<div class="flex flex-col gap-2"><span class="font-title text-title-md text-on-surface">Başlamazdan əvvəl özünüzü nə qədər arxayın hiss edirsiniz?</span>'+
    '<div class="grid grid-cols-5 gap-gutter-sm" id="soft-pre">'+CONF.map(function(c,i){return '<button type="button" data-pre="'+(i+1)+'" aria-pressed="false" class="'+IDLE+' flex flex-col items-center gap-0.5"><span class="font-headline text-headline-sm tabular-nums">'+(i+1)+'</span><span class="font-body text-body-sm font-normal">'+c+'</span></button>';}).join('')+'</div></div>'+
    '<p class="font-body text-body-sm text-on-surface-muted">Bu məşq peşəkar psixoloji dəstəyi əvəz etmir. Müsahibə qorxusu gündəlik həyatınıza ciddi təsir edirsə, mütəxəssisə müraciət etməyi tövsiyə edirik.</p>';
  var infoBox=enter.closest('div.p-gutter-md');
  if(infoBox&&infoBox.parentElement)infoBox.parentElement.insertBefore(panel,infoBox);
  var infoP=infoBox&&infoBox.querySelector('p');var origInfo=infoP?infoP.textContent:'';

  /* ---- 3. room panel ---- */
  var qWrap=qText.parentElement;
  var rp=document.createElement('div');
  rp.id='soft-panel';rp.className='hidden flex-col gap-gutter-md p-gutter-md rounded-lg bg-surface border border-outline-subtle';
  rp.innerHTML=
    '<div><p class="font-label text-label-md text-on-surface mb-2">Cavabınızda hansı hissələr var? <span class="font-normal text-on-surface-muted">(STAR)</span></p>'+
    '<div class="flex flex-wrap gap-gutter-sm" id="soft-star">'+STAR.map(function(s,i){return '<label class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-outline-subtle bg-surface-page font-label text-label-md text-on-surface cursor-pointer"><input type="checkbox" data-star="'+i+'" class="accent-[#2F5D50]"> '+s+'</label>';}).join('')+'</div></div>'+
    '<div><p class="font-label text-label-md text-on-surface mb-2">Bu cavabdan sonra özünüzü necə hiss edirsiniz?</p>'+
    '<div class="grid grid-cols-5 gap-gutter-sm" id="soft-conf">'+CONF.map(function(c,i){return '<button type="button" data-conf="'+(i+1)+'" aria-pressed="false" class="'+IDLE+' flex flex-col items-center"><span class="font-headline text-headline-sm tabular-nums">'+(i+1)+'</span><span class="font-body text-body-sm font-normal hidden sm:block">'+c+'</span></button>';}).join('')+'</div></div>';
  qWrap.parentElement.insertBefore(rp,qWrap.nextElementSibling);

  /* ---- 4. report ---- */
  var rep=document.createElement('section');
  rep.id='vi-soft-report';rep.setAttribute('aria-label','Davranış məşqi nəticəsi');tabindexFix(rep);
  rep.className='hidden bg-surface border border-outline-subtle rounded-xl p-gutter-lg md:p-gutter-xl flex-col gap-gutter-lg shadow-[0_1px_2px_rgba(22,29,27,0.04),0_6px_20px_-4px_rgba(22,29,27,0.03)]';
  results.parentElement.insertBefore(rep,results);
  function tabindexFix(el){el.tabIndex=-1;}

  /* ---- state helpers ---- */
  function bank(){return FOCUS[S.focus].q;}
  function cur(){return S.ans[S.idx]||(S.ans[S.idx]={star:[false,false,false,false],conf:null});}
  function paintToggleGroup(sel,attr,val){
    rp.parentElement&&document.querySelectorAll(sel).forEach(function(b){var on=Number(b.getAttribute(attr))===val;b.className=(on?ACTIVE:IDLE)+(b.className.indexOf('flex')>-1?' '+b.className.split(' ').filter(function(c){return /^(flex|items-|gap-|text-left|hidden|sm:)/.test(c);}).join(' '):'');b.setAttribute('aria-pressed',String(on));});
  }
  function showQuestion(){
    var q=bank()[S.idx];
    qText.textContent='“'+q+'”';
    if(qText.nextElementSibling)qText.nextElementSibling.textContent='Tövsiyə: '+FOCUS[S.focus].tip;
    var l=document.getElementById('question-progress-label'),b=document.getElementById('question-progress-bar');
    if(l)l.textContent='Sual '+(S.idx+1)+' / '+bank().length;
    if(b)b.style.width=((S.idx+1)/bank().length*100)+'%';
    var a=cur();
    rp.querySelectorAll('[data-star]').forEach(function(c){c.checked=!!a.star[c.getAttribute('data-star')];});
    document.querySelectorAll('#soft-conf [data-conf]').forEach(function(b){var on=Number(b.getAttribute('data-conf'))===a.conf;b.className=(on?ACTIVE:IDLE)+' flex flex-col items-center';b.setAttribute('aria-pressed',String(on));});
    if(nextBtn){var last=S.idx===bank().length-1;nextBtn.disabled=last;nextBtn.classList.toggle('opacity-50',last);}
  }
  function activate(on){
    S.active=on;
    panel.classList.toggle('hidden',!on);panel.classList.toggle('flex',on);
    rp.classList.toggle('hidden',!on);rp.classList.toggle('flex',on);
    if(infoP)infoP.textContent=on?'5 sual • Sürəti siz təyin edirsiniz • İstənilən sualı keçə bilərsiniz • Mükəmməllik yox, təkrar vacibdir.':origInfo;
    if(on){S.idx=0;S.ans=[];showQuestion();}
    else{qText.textContent=orig.q;if(qText.nextElementSibling)qText.nextElementSibling.textContent=orig.tip;
      var l=document.getElementById('question-progress-label'),b=document.getElementById('question-progress-bar');
      if(l&&orig.label)l.textContent=orig.label;if(b)b.style.width=orig.bar;if(nextBtn){nextBtn.disabled=false;nextBtn.classList.remove('opacity-50');}}
  }

  chip.addEventListener('click',function(){
    document.querySelectorAll('[data-setup-group="type"]').forEach(function(c){c.className=IDLE+' transition-colors duration-state-change';});
    chip.className=ACTIVE+' transition-colors duration-state-change';activate(true);
  });
  typeChips.forEach(function(c){c.addEventListener('click',function(){if(S.active){chip.className=IDLE;activate(false);}});});
  panel.addEventListener('click',function(e){
    var f=e.target.closest('[data-soft-focus]');
    if(f){S.focus=f.getAttribute('data-soft-focus');panel.querySelectorAll('[data-soft-focus]').forEach(function(b){b.className=(b===f?ACTIVE:IDLE)+' text-left flex flex-col gap-1';});showQuestion();return;}
    var p=e.target.closest('[data-pre]');
    if(p){S.pre=Number(p.getAttribute('data-pre'));panel.querySelectorAll('[data-pre]').forEach(function(b){var on=b===p;b.className=(on?ACTIVE:IDLE)+' flex flex-col items-center gap-0.5';b.setAttribute('aria-pressed',String(on));});}
  });
  rp.addEventListener('change',function(e){var c=e.target.closest('[data-star]');if(c)cur().star[c.getAttribute('data-star')]=c.checked;});
  rp.addEventListener('click',function(e){var b=e.target.closest('[data-conf]');if(b){cur().conf=Number(b.getAttribute('data-conf'));showQuestion();}});

  /* intercept existing handlers only in soft mode (capture phase) */
  document.addEventListener('click',function(e){
    if(!S.active)return;
    if(e.target.closest('#next-question-btn')){
      e.stopImmediatePropagation();
      if(S.idx<bank().length-1){S.idx++;showQuestion();}
    }else if(e.target.closest('#end-interview-btn')){
      e.stopImmediatePropagation();finish();
    }else if(e.target.closest('#enter-room-btn')){
      S.idx=0;S.ans=[];showQuestion();
    }
  },true);

  /* ---- finish & report ---- */
  function mean(a){return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:null;}
  function fmt(n,d){return n===null?'—':n.toFixed(d===undefined?1:d).replace('.',',');}
  function finish(){
    var answered=S.ans.filter(function(a){return a&&(a.conf||a.star.some(Boolean));});
    var confs=answered.filter(function(a){return a.conf;}).map(function(a){return a.conf;});
    var post=mean(confs);
    var starPct=answered.length?mean(answered.map(function(a){return a.star.filter(Boolean).length/4;}))*100:null;
    var comp=STAR.map(function(_,i){return answered.length?answered.filter(function(a){return a.star[i];}).length/answered.length:0;});
    var weak=comp.indexOf(Math.min.apply(null,comp));
    var delta=(post!==null&&S.pre)?post-S.pre:null;
    var NEXT={gentle:'Hazır olduqda “Özünəinam” fokusuna keçin.',confidence:'Növbəti dəfə “Komanda işi” fokusunu sınayın.',team:'Növbəti dəfə “Liderlik” fokusunu sınayın.',leader:'Əsas video müsahibə məşqinə keçməyə hazırsınız.'};
    var tips=[];
    if(!answered.length)tips.push('Bu dəfə cavab qiymətləndirməsi daxil edilməyib. Növbəti sessiyada STAR hissələrini və hisslərinizi qeyd edin.');
    else{
      if(delta!==null)tips.push(delta>0?'Arxayınlıq hissiniz '+S.pre+'-dən '+fmt(post)+'-ə yüksəldi. Təkrarın təsiri görünür.':(delta<0?'Bu dəfə sessiya çətin keçdi. Bu normaldır. Eyni fokusla, daha rahat tempdə təkrar edin.':'Arxayınlıq hissiniz sabit qaldı. Fokusu dəyişmədən təkrar etmək bəs edir.'));
      if(starPct<75)tips.push('Ən az istifadə etdiyiniz STAR hissəsi: '+STAR[weak]+'. '+(weak===3?'Cavabı mümkünsə rəqəmlə yekunlaşdırın.':weak===2?'Konkret nə etdiyinizi “mən” ilə deyin.':'Cavaba qısa kontekstlə başlayın.'));
      else tips.push('STAR strukturunu yaxşı tətbiq edirsiniz. İndi cavabları daha qısa və aydın verməyə çalışın.');
      tips.push(NEXT[S.focus]);
    }
    var st=rd();st.softSkills=st.softSkills||{sessions:[]};st.softSkills.sessions=st.softSkills.sessions||[];
    var d=new Date();var date=d.getDate()+' '+['Yanvar','Fevral','Mart','Aprel','May','İyun','İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'][d.getMonth()]+' '+d.getFullYear();
    st.softSkills.sessions.unshift({date:date,focus:S.focus,pre:S.pre,post:post===null?null:Math.round(post*10)/10,star:starPct===null?null:Math.round(starPct),answered:answered.length});
    st.softSkills.sessions=st.softSkills.sessions.slice(0,20);
    st.events=st.events||[];st.events.unshift('Davranış məşqi → '+FOCUS[S.focus].label+' ('+answered.length+' cavab)');
    window.CareerArenaStore.write(st);

    var hist=st.softSkills.sessions.slice(1,6).map(function(s){return '<li class="flex items-center justify-between gap-3 py-2 border-b border-outline-subtle last:border-0"><span class="font-body text-body-md text-on-surface">'+esc(s.date)+' · '+esc(FOCUS[s.focus]?FOCUS[s.focus].label:s.focus)+'</span><span class="font-label text-label-md text-forest-green tabular-nums">'+(s.pre||'—')+' → '+(s.post===null?'—':fmt(s.post))+'</span></li>';}).join('');
    function card(t,v,sub){return '<div class="p-gutter-md rounded-lg bg-surface-page flex flex-col gap-1"><span class="font-label text-label-sm text-on-surface-muted">'+t+'</span><span class="font-headline text-headline-md text-on-surface tabular-nums">'+v+'</span><span class="font-body text-body-sm text-on-surface-muted">'+sub+'</span></div>';}
    rep.innerHTML=
      '<header class="border-b border-outline-subtle pb-gutter-md"><h2 class="font-headline text-headline-md text-on-surface">Məşqin yekunu — '+esc(FOCUS[S.focus].label)+'</h2>'+
      '<p class="font-body text-body-md text-on-surface-muted mt-0.5">Bu nəticə sizin öz qiymətləndirməniz əsasında hazırlanıb.</p></header>'+
      '<div class="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">'+
        card('Başlanğıc arxayınlıq',S.pre?S.pre+' / 5':'—','Məşqdən əvvəl')+
        card('Məşq sonrası',post===null?'—':fmt(post)+' / 5','Cavablar üzrə orta')+
        card('STAR strukturu',starPct===null?'—':Math.round(starPct)+'%','Doldurulan hissələr')+'</div>'+
      '<div><h3 class="font-title text-title-md text-on-surface mb-2">Növbəti addımlar</h3><ul class="flex flex-col gap-2">'+tips.map(function(t){return '<li class="flex gap-2 font-body text-body-md text-on-surface"><span class="material-symbols-outlined text-[18px] text-forest-green mt-0.5" aria-hidden="true">check_circle</span><span>'+esc(t)+'</span></li>';}).join('')+'</ul></div>'+
      (hist?'<div><h3 class="font-title text-title-md text-on-surface mb-1">Əvvəlki sessiyalar</h3><ul>'+hist+'</ul></div>':'')+
      '<div class="flex flex-wrap gap-gutter-sm"><button type="button" id="soft-again" class="inline-flex items-center justify-center px-5 py-2.5 rounded bg-forest-green text-on-forest-green font-label text-label-lg hover:bg-forest-green-hover">Yenidən məşq et</button>'+
      '<a href="analytics.html" class="inline-flex items-center justify-center px-5 py-2.5 rounded bg-surface border border-outline-subtle text-forest-green font-label text-label-lg hover:bg-surface-subtle">Analitikaya bax</a></div>';
    rep.classList.remove('hidden');rep.classList.add('flex');
    room.classList.add('hidden');room.classList.remove('flex');
    rep.scrollIntoView({behavior:'smooth',block:'start'});rep.focus({preventScroll:true});
    if(window.CareerArenaUI)window.CareerArenaUI.toast('Məşq yadda saxlanıldı.','success');
    document.getElementById('soft-again').addEventListener('click',function(){
      rep.classList.add('hidden');rep.classList.remove('flex');
      var tab=document.querySelector('.vi-tab[data-vi-tab="setup"]');if(tab)tab.click();
      activate(true);setup.scrollIntoView({behavior:'smooth'});
    });
  }

  /* deep link: video-interview.html#soft */
  function fromHash(){
    if(location.hash==='#soft'){
      var tab=document.querySelector('.vi-tab[data-vi-tab="setup"]');if(tab)tab.click();
      chip.click();
    }
  }
  fromHash();window.addEventListener('hashchange',fromHash);
})();
