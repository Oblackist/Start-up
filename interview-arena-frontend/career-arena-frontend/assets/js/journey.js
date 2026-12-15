/* Guided journey: the site tells the user where to go next.
   Progress = pages the user has opened + results saved in the browser store. No backend. */
(function(){
  'use strict';
  var KEY='career_arena_journey_v1';
  var file=location.pathname.split('/').pop()||'index.html';
  var base=(document.currentScript&&document.currentScript.src)||'';
  var AREN=base?base.replace(/js\/journey\.js.*$/,'img/aren.svg'):'../assets/img/aren.svg';

  var STEPS=[
    {id:'cv',icon:'description',short:'CV',title:'CV-ni təhlil et',why:'Güclü tərəflərini və çatışmayan bacarıqları görmək üçün ilk addımdır.',href:'cv-analyzer.html'},
    {id:'match',icon:'work_outline',short:'Uyğunluq',title:'Sənə uyğun vakansiyaları gör',why:'CV-nə əsasən hansı vəzifələrə daha yaxın olduğunu göstərir.',href:'career-matching.html'},
    {id:'roadmap',icon:'route',short:'Plan',title:'İnkişaf planını hazırla',why:'Hədəfə çatmaq üçün addım-addım tapşırıqları bir yerdə topla.',href:'roadmap.html'},
    {id:'speaking',icon:'record_voice_over',short:'Danışıq',title:'Danışıq məşqinə başla',why:'Fikrini aydın və arxayın ifadə etmək vərdişi təkrarla formalaşır.',href:'speaking-mentor.html'},
    {id:'soft',icon:'psychology',short:'Özünəinam',title:'Özünəinam və davranış məşqi et',why:'Özünütəqdimat, komanda işi və liderlik suallarını rahat tempdə məşq et.',href:'video-interview.html#soft'},
    {id:'exam',icon:'fact_check',short:'İmtahan',title:'Exam Arena-da biliyini yoxla',why:'Bacarıq səviyyəni ölç və zəif mövzuları müəyyən et.',exam:true,href:'exam-arena-preview.html'},
    {id:'analytics',icon:'analytics',short:'Nəticə',title:'İrəliləyişini izlə',why:'Bütün məşqlərin nəticəsini bir yerdə gör.',href:'analytics.html'}
  ];
  var PAGE2STEP={'cv-analyzer.html':'cv','career-matching.html':'match','roadmap.html':'roadmap','speaking-mentor.html':'speaking','analytics.html':'analytics'};

  function read(){try{var j=JSON.parse(localStorage.getItem(KEY));return j&&j.visited?j:{visited:{}};}catch(e){return {visited:{}};}}
  function write(j){try{localStorage.setItem(KEY,JSON.stringify(j));}catch(e){}}
  var J=read();
  function mark(id){if(!J.visited[id]){J.visited[id]=Date.now();write(J);}}
  if(PAGE2STEP[file])mark(PAGE2STEP[file]);
  document.addEventListener('click',function(e){if(e.target.closest('[data-exam-arena-link]'))mark('exam');});

  var st=(window.CareerArenaStore&&window.CareerArenaStore.read())||{};
  var sessions=(st.softSkills&&st.softSkills.sessions)||[];
  function done(s){return s.id==='soft'?sessions.length>0:!!J.visited[s.id];}
  var doneCount=STEPS.filter(done).length;

  function nextStep(){
    var s=STEPS.filter(function(x){return !done(x);})[0];
    if(s)return s;
    var EX={english:'İngilis dili',excel:'Excel',sql:'SQL',pm:'Məhsul idarəetməsi'};
    if(sessions.length<3)return {id:'soft',icon:'psychology',title:'Özünəinam məşqini təkrarla',why:'Bu günə qədər '+sessions.length+' / 3 sessiya tamamlanıb. Müntəzəm təkrar arxayınlığı artırır.',href:'video-interview.html#soft'};
    var sc=(st.examArena&&st.examArena.scores)||{},low=null;
    Object.keys(sc).forEach(function(k){if(low===null||sc[k]<sc[low])low=k;});
    if(low!==null&&sc[low]<80)return {id:'exam',icon:'fact_check',title:'Exam Arena: '+(EX[low]||low)+' üzrə təkmilləşdir',why:'Ən aşağı nəticən '+Number(sc[low])+'%-dir. 80%-dən yuxarı hədəfləyək.',exam:true,href:'exam-arena-preview.html'};
    var sp=st.speakingMentor&&st.speakingMentor.avgScore;
    if(sp&&sp<80)return {id:'speaking',icon:'record_voice_over',title:'Danışıq məşqini davam etdir',why:'Orta nəticən '+Number(sp)+'/100-dür. Hər gün qısa məşq kifayətdir.',href:'speaking-mentor.html'};
    var rm=st.roadmap;
    if(rm&&rm.completedCount<rm.totalCount)return {id:'roadmap',icon:'route',title:'Planda qalan tapşırıqlara bax',why:(rm.totalCount-rm.completedCount)+' tapşırıq qalıb.',href:'roadmap.html'};
    return {id:'analytics',icon:'analytics',title:'İrəliləyişini yoxla',why:'Bütün mərhələləri tamamlamısan. Nəticələrə baxıb yeni hədəf seç.',href:'analytics.html'};
  }
  var next=nextStep();
  window.CareerArenaJourney={steps:STEPS,next:next,doneCount:doneCount,total:STEPS.length};

  function cta(cls){
    return '<a href="'+next.href+'"'+(next.exam?' data-exam-arena-link':'')+' class="'+cls+'">'+
      (doneCount===0?'Başla':'Davam et')+' <span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span></a>';
  }
  var btn='inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-forest-green text-on-forest-green font-label text-label-lg hover:bg-forest-green-hover shrink-0';

  var main=document.getElementById('main-content');
  if(main&&main.firstElementChild){
    var el=document.createElement('section');
    el.setAttribute('aria-label','Növbəti addım');
    if(file==='dashboard.html'){
      el.id='journey-hero';
      el.className='bg-surface border border-outline-subtle rounded-xl p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row gap-gutter-lg shadow-[0_1px_2px_rgba(22,29,27,0.04),0_6px_20px_-4px_rgba(22,29,27,0.03)]';
      var dots=STEPS.map(function(s,i){
        var d=done(s),cur=!d&&s.id===next.id;
        return '<li class="flex items-center gap-2 min-w-0"><span class="w-6 h-6 rounded-full flex items-center justify-center shrink-0 font-label text-label-sm tabular-nums '+
          (d?'bg-forest-green text-on-forest-green':(cur?'border-2 border-forest-green text-forest-green':'border border-outline-subtle text-on-surface-muted'))+'">'+
          (d?'<span class="material-symbols-outlined text-[14px]" aria-hidden="true">check</span>':(i+1))+'</span>'+
          '<span class="hidden xl:inline font-label text-label-sm '+(cur?'text-on-surface':'text-on-surface-muted')+'">'+s.short+'</span></li>';
      }).join('');
      el.innerHTML='<img src="'+AREN+'" alt="Aren — AI köməkçi" width="88" height="88" class="shrink-0 self-start">'+
        '<div class="flex-1 min-w-0 flex flex-col gap-gutter-sm">'+
          '<span class="font-label text-label-sm text-gold-text">Bu gün üçün planın · '+doneCount+' / '+STEPS.length+' addım</span>'+
          '<h2 class="font-headline text-headline-md text-on-surface">'+next.title+'</h2>'+
          '<p class="font-body text-body-md text-on-surface-muted max-w-prose">'+next.why+'</p>'+
          '<div class="flex flex-wrap items-center gap-gutter-md mt-1">'+cta(btn)+'</div>'+
          '<ol class="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2" aria-label="Karyera yolu addımları">'+dots+'</ol>'+
        '</div>';
    }else{
      el.id='journey-bar';
      el.className='bg-surface border border-outline-subtle rounded-xl px-gutter-md py-3 flex flex-col sm:flex-row sm:items-center gap-gutter-md';
      el.innerHTML='<img src="'+AREN+'" alt="" width="40" height="40" class="shrink-0">'+
        '<div class="flex-1 min-w-0"><p class="font-label text-label-sm text-gold-text">Növbəti addım · '+doneCount+' / '+STEPS.length+'</p>'+
        '<p class="font-title text-title-md text-on-surface">'+next.title+'</p></div>'+cta(btn.replace('px-5 py-2.5','px-4 py-2'));
    }
    main.insertBefore(el,main.firstElementChild);
  }

  var mount=document.getElementById('sidebar-journey');
  if(mount){
    mount.href=next.href;if(next.exam)mount.setAttribute('data-exam-arena-link','');
    mount.innerHTML='<span class="flex items-center justify-between"><span class="font-label text-label-md text-on-surface">Karyera yolu</span>'+
      '<span class="font-label text-label-md text-forest-green tabular-nums">'+doneCount+' / '+STEPS.length+'</span></span>'+
      '<span class="block w-full h-1.5 rounded-full bg-surface-muted overflow-hidden"><span class="block h-full rounded-full bg-forest-green" style="width:'+Math.round(doneCount/STEPS.length*100)+'%"></span></span>'+
      '<span class="font-body text-body-sm text-on-surface-muted">Növbəti: '+next.title+'</span>';
  }
})();
