/* Exam Arena integration — single entry point.
   Every element marked data-exam-arena-link goes through here. Nothing here talks to a server. */
(function(){
  'use strict';
  var cfg=window.CAREER_ARENA_CONFIG||{examArena:{}};

  /** Returns a validated absolute URL, or null when not configured / invalid. */
  function getExamArenaUrl(){
    var raw=(cfg.examArena&&cfg.examArena.url||'').trim();
    if(!raw)return null;
    try{
      var u=new URL(raw);
      var ok=u.protocol==='https:'||(u.protocol==='http:'&&(u.hostname==='localhost'||u.hostname==='127.0.0.1'));
      return ok?u.href:null;
    }catch(e){return null;}
  }

  /** Future seam: when backend auth exists, fetch a one-time handoff code here and append it.
      Today it returns the plain URL — no identity or progress is transferred. */
  function buildHandoffUrl(base){return base;}

  /** Payload shape the future sync API is expected to exchange. Built from demo data only. */
  function getSyncPayload(){
    var st=window.CareerArenaStore&&window.CareerArenaStore.read();
    return {schemaVersion:(cfg.sync&&cfg.sync.schemaVersion)||1,mode:'local',userRef:null,
      interview:st?{careerReadiness:st.user&&st.user.careerReadiness,cvScore:st.cv&&st.cv.score}:null,
      exam:st?st.examArena:null,connected:false};
  }

  var base=(document.currentScript&&document.currentScript.src)||'';
  var arenSrc=base?base.replace(/js\/integration\.js.*$/,'img/aren.svg'):'../assets/img/aren.svg';
  var dlg,lastFocus;
  function buildDialog(){
    dlg=document.createElement('div');dlg.className='ca-modal hidden';dlg.setAttribute('role','dialog');
    dlg.setAttribute('aria-modal','true');dlg.setAttribute('aria-labelledby','ea-title');
    dlg.innerHTML=
     '<div class="ca-modal__card">'+
       '<div class="flex items-start gap-3">'+
         '<img src="'+arenSrc+'" alt="" width="56" height="56" class="shrink-0">'+
         '<div><h3 id="ea-title" class="font-title text-title-md text-on-surface">Exam Arena ünvanı təyin edilməyib</h3>'+
         '<p class="font-body text-body-sm text-on-surface-muted mt-1">Exam Arena veb-saytına keçid üçün ünvan hələ konfiqurasiya edilməyib. '+
         'Komanda <code class="font-mono text-mono-sm">config/integration.config.js</code> faylında <code class="font-mono text-mono-sm">examArena.url</code> dəyərini doldurmalıdır.</p></div>'+
       '</div>'+
       '<div class="flex flex-wrap justify-end gap-2 mt-5">'+
         '<a id="ea-preview" class="ca-btn ca-btn--ghost" href="#">Nəticə səhifəsinə bax</a>'+
         '<button id="ea-close" type="button" class="ca-btn ca-btn--primary">Bağla</button>'+
       '</div></div>';
    document.body.appendChild(dlg);
    var pv=(cfg.examArena&&cfg.examArena.previewPage)||'exam-arena-preview.html';
    dlg.querySelector('#ea-preview').href=(location.pathname.indexOf('/pages/')>-1?'':'pages/')+pv;
    dlg.querySelector('#ea-close').addEventListener('click',close);
    dlg.addEventListener('click',function(e){if(e.target===dlg)close();});
    dlg.addEventListener('keydown',function(e){
      if(e.key==='Escape'){close();return;}
      if(e.key==='Tab'){var f=dlg.querySelectorAll('a[href],button');var a=f[0],z=f[f.length-1];
        if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}
        else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
    });
  }
  function open(){if(!dlg)buildDialog();lastFocus=document.activeElement;dlg.classList.remove('hidden');
    requestAnimationFrame(function(){dlg.classList.add('is-in');dlg.querySelector('#ea-close').focus();});}
  function close(){if(!dlg)return;dlg.classList.remove('is-in');dlg.classList.add('hidden');if(lastFocus)lastFocus.focus();}

  function openExamArena(){
    var url=getExamArenaUrl();
    if(!url){open();return false;}
    var target=buildHandoffUrl(url);
    if(cfg.examArena.openInNewTab===false){location.href=target;}
    else{window.open(target,'_blank','noopener,noreferrer');
      if(window.CareerArenaUI)window.CareerArenaUI.toast('Exam Arena yeni tabda açıldı.','success');}
    return true;
  }

  document.addEventListener('click',function(e){
    var el=e.target.closest('[data-exam-arena-link]');
    if(!el)return;
    e.preventDefault();openExamArena();
  });

  window.CareerArenaIntegration={getExamArenaUrl:getExamArenaUrl,openExamArena:openExamArena,getSyncPayload:getSyncPayload,
    status:function(){return {examArenaConfigured:!!getExamArenaUrl(),authMode:cfg.auth&&cfg.auth.mode,syncEnabled:!!(cfg.sync&&cfg.sync.enabled)};}};
})();
