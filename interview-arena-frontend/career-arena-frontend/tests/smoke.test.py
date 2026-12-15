import os,re,json
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
PAGES=['dashboard','cv-analyzer','career-matching','roadmap','speaking-mentor','video-interview','course-library','personal-branding','analytics','exam-arena-preview','notifications','settings','recruiter-portal']
IA=[p for p in PAGES if p!='recruiter-portal']
res=[];fail=0
def ok(name,cond,extra=''):
    global fail
    res.append(('PASS' if cond else 'FAIL',name,extra)); fail+= (not cond)
def go_click(pg,sel_or_loc,timeout=4000):
    loc=pg.locator(sel_or_loc).first if isinstance(sel_or_loc,str) else sel_or_loc
    with pg.expect_navigation(timeout=timeout):
        loc.evaluate('e=>e.click()')
def url(p): return f'file://{ROOT}/pages/{p}.html'
with sync_playwright() as pw:
    b=pw.chromium.launch()
    def newctx(cfg_url=''):
        c=b.new_context(viewport={'width':1440,'height':900})
        def handler(route):
            u=route.request.url
            if u.startswith('file://'):
                if cfg_url is not None and u.endswith('integration.config.js'):
                    return route.fulfill(body="window.CAREER_ARENA_CONFIG=Object.freeze({examArena:{url:'%s',openInNewTab:true,previewPage:'exam-arena-preview.html'},sync:{enabled:false},auth:{mode:'demo'}});"%cfg_url,content_type='text/javascript')
                return route.continue_()
            return route.abort()
        c.route('**/*',handler); return c
    # 1 JS errors + nav targets
    c=newctx()
    for p in PAGES:
        pg=c.new_page(); errs=[]
        pg.on('pageerror',lambda e,errs=errs:errs.append(str(e)))
        pg.goto(url(p)); pg.wait_for_timeout(250)
        ok(f'{p}: no uncaught JS errors',not errs,'; '.join(errs)[:120])
        ok(f'{p}: skip link + main landmark',pg.locator('a.skip-link').count()==1 and pg.locator('#main-content').count()==1)
        if p in IA:
            hrefs=pg.eval_on_selector_all('aside nav a','els=>els.map(e=>e.getAttribute("href"))')
            ok(f'{p}: 10 sidebar items, none "#"',len(hrefs)==10 and '#' not in hrefs,str(hrefs)[:100])
            ok(f'{p}: Exam Arena item wired',pg.locator('aside [data-exam-arena-link]').count()==1)
            ok(f'{p}: no "demo" chip / label visible',pg.locator('#demo-chip').count()==0 and 'demo' not in pg.inner_text('body').lower())
            ok(f'{p}: no "Azərbaycan" brand subtitle',pg.locator('aside a:has-text("Career Arena") >> text=Azərbaycan').count()==0)
            ok(f'{p}: theme toggle present',pg.locator('#theme-toggle').count()==1)
            ok(f'{p}: next-step guide + sidebar progress',(pg.locator('#journey-hero').count()+pg.locator('#journey-bar').count())==1 and pg.locator('#sidebar-journey').inner_text().strip()!='')
            ok(f'{p}: no CDN Tailwind, built CSS linked',pg.locator('script[src*="cdn.tailwindcss"]').count()==0 and pg.locator('link[href$="tailwind.css"]').count()==1)
            ok(f'{p}: user bound from store (no hard-coded name in markup)','Aydan' not in open(f'{ROOT}/pages/{p}.html',encoding='utf8').read())
            ok(f'{p}: no remote portrait images',pg.locator('img[src*="googleusercontent"]').count()==0)
        pg.close()
    # 2 Exam Arena unconfigured: dialog on every IA page
    for p in IA:
        pg=c.new_page(); pg.goto(url(p)); start=pg.url
        pg.evaluate("document.querySelector('[data-exam-arena-link]').click()")
        pg.wait_for_timeout(120)
        vis=pg.locator('.ca-modal:not(.hidden)').count()==1
        ok(f'{p}: Exam Arena (URL unset) opens explanatory dialog, no navigation',vis and pg.url==start)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(80)
        ok(f'{p}: Esc closes dialog',pg.locator('.ca-modal:not(.hidden)').count()==0)
        pg.close()
    # 3 Exam Arena configured (test fixture URL only)
    c2=newctx('https://exam.example.test')
    pg=c2.new_page(); pg.goto(url('analytics'))
    pg.evaluate("window.__opened=[];window.open=function(){window.__opened.push([...arguments]);return null};0")
    pg.evaluate("document.querySelector('aside [data-exam-arena-link]').click()")
    o=pg.evaluate('window.__opened')
    ok('Exam Arena (URL set) → window.open new tab w/ noopener',len(o)==1 and o[0][0].startswith('https://exam.example.test') and 'noopener' in o[0][2],str(o)[:100])
    pg.close()
    c3=newctx('javascript:alert(1)')
    pg=c3.new_page(); pg.goto(url('analytics')); pg.evaluate("document.querySelector('aside [data-exam-arena-link]').click()")
    ok('Invalid/unsafe configured URL rejected',pg.locator('.ca-modal:not(.hidden)').count()==1 and pg.evaluate('CareerArenaIntegration.getExamArenaUrl()') is None)
    pg.close()
    # 3b real shipped config
    cr=b.new_context(); cr.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file://') else r.abort())
    pg=cr.new_page(); pg.goto(url('analytics')); pg.evaluate("window.__o=[];window.open=function(){window.__o.push(Array.from(arguments));return null};0")
    pg.evaluate("document.querySelector('aside [data-exam-arena-link]').click()")
    ok('Shipped config opens https://careerarena.dpdns.org/',pg.evaluate('window.__o')[0][0]=='https://careerarena.dpdns.org/')
    pg.close()
    # 4 sidebar navigation walk
    pg=c.new_page(); pg.goto(url('dashboard')); seen=[]
    for i in range(9):
        links=pg.locator('aside nav a:not([data-exam-arena-link])')
        go_click(pg,links.nth(i)); seen.append(os.path.basename(pg.url))
        pg.goto(url('dashboard'))
    ok('Sidebar walk reaches 9 distinct pages',len(set(seen))==9,str(seen))
    # 5 dashboard CTAs
    exp={'CV-ni təhlil et':'cv-analyzer','Məşqə başla':'speaking-mentor','Müsahibəyə başla':'video-interview','Hədəfi yenilə':'career-matching','İnkişafa davam et':'roadmap'}
    for lab,dest in exp.items():
        pg.goto(url('dashboard')); go_click(pg,pg.locator(f'button[data-nav]:has-text("{lab}")').first)
        ok(f'Dashboard CTA "{lab}" → {dest}',dest in pg.url)
    # 6 hub
    pg.goto(f'file://{ROOT}/index.html'); go_click(pg,pg.locator('#open-interview-arena'))
    ok('Hub: Interview Arena button → dashboard',pg.url.endswith('pages/dashboard.html'))
    pg.goto(f'file://{ROOT}/index.html'); pg.locator('#open-exam-arena').click(); pg.wait_for_timeout(150)
    ok('Hub: Exam Arena button handled (dialog, no navigation)',pg.locator('.ca-modal:not(.hidden)').count()==1 and pg.url.endswith('index.html'))
    # 7 brand/breadcrumb/profile
    pg.goto(url('analytics')); go_click(pg,pg.locator('header nav a:has-text("Career Arena")'))
    ok('Breadcrumb "Career Arena" → hub',pg.url.endswith('index.html'))
    pg.goto(url('analytics')); go_click(pg,pg.locator('header a[href="settings.html"]'))
    ok('Profile block → settings',pg.url.endswith('settings.html'))
    # 8 inert link guard
    pg.goto(url('course-library')); before=pg.url
    pg.locator('a[href="#"]').first.evaluate('e=>e.click()'); pg.wait_for_timeout(100)
    ok('Dead "#" link shows demo toast instead of silent jump',pg.locator('.ca-toast').count()==1 and pg.url==before)
    # 9 mobile drawer
    m=b.new_context(viewport={'width':390,'height':800}); m.route('**/*',lambda r:r.continue_() if r.request.url.startswith('file://') else r.abort())
    pm=m.new_page(); pm.goto(url('dashboard'))
    pm.evaluate("document.getElementById('sidebar-open-btn').click()")
    opened=pm.evaluate("!document.getElementById('app-sidebar').classList.contains('-translate-x-full')")
    pm.keyboard.press('Escape'); pm.wait_for_timeout(60)
    closed=pm.evaluate("document.getElementById('app-sidebar').classList.contains('-translate-x-full')")
    ok('Mobile drawer opens and Esc closes (class-level; built CSS)',opened and closed)
    # 10 theme toggle + persistence
    pg=c.new_page(); pg.goto(url('dashboard'))
    pg.locator('#theme-toggle').click()
    dark=pg.evaluate("document.documentElement.classList.contains('dark')")
    pg.reload()
    ok('Theme: toggle → dark, persists after reload',dark and pg.evaluate("document.documentElement.classList.contains('dark')") and pg.locator('#theme-toggle .material-symbols-outlined').inner_text()=='light_mode')
    pg.locator('#theme-toggle').click()
    ok('Theme: toggle back → light',not pg.evaluate("document.documentElement.classList.contains('dark')"))
    # 11 module search
    pg.fill('#global-search','musahibe'); 
    ok('Search: "musahibe" finds Video Müsahibə (diacritic-insensitive)',pg.locator('#search-results a:has-text("Video")').count()==1)
    # 12 guided journey progression
    fresh=newctx(); pg=fresh.new_page(); pg.goto(url('dashboard'))
    t1=pg.locator('#journey-hero h2').inner_text()
    ok('Journey: fresh user is told to start with CV',t1=='CV-ni təhlil et',t1)
    seq=[]
    for page in ['cv-analyzer','career-matching','roadmap','speaking-mentor']:
        pg.goto(url(page))
    pg.goto(url('dashboard')); t2=pg.locator('#journey-hero h2').inner_text()
    ok('Journey: after visiting 4 steps → next is behavioral/confidence practice',t2=='Özünəinam və davranış məşqi et',t2)
    ok('Journey: sidebar progress shows 4 / 7','4 / 7' in pg.locator('#sidebar-journey').inner_text())
    # 13 behavioral / confidence track end-to-end
    pg.goto(url('video-interview')+'#soft'); pg.wait_for_timeout(150)
    ok('Soft: deep link #soft opens setup with soft panel',pg.locator('#soft-setup:not(.hidden)').count()==1)
    pg.locator('[data-soft-focus="gentle"]').click(); pg.locator('#soft-pre [data-pre="2"]').click()
    pg.locator('#enter-room-btn').click(); pg.wait_for_timeout(100)
    q1=pg.locator('#vi-question-text').inner_text()
    ok('Soft: gentle-start first question shown',q1.startswith('“Adınızı'),q1[:40])
    pg.locator('#soft-star [data-star="0"]').check(); pg.locator('#soft-star [data-star="2"]').check(); pg.locator('#soft-conf [data-conf="4"]').click()
    pg.locator('#next-question-btn').click(); q2=pg.locator('#vi-question-text').inner_text()
    ok('Soft: next question advances',q2!=q1)
    for _ in range(3): pg.locator('#next-question-btn').click()
    ok('Soft: last question disables next',pg.locator('#next-question-btn').is_disabled())
    pg.locator('#end-interview-btn').click(); pg.wait_for_timeout(150)
    rep=pg.locator('#vi-soft-report').inner_text()
    ok('Soft: report built from self-assessment (2 → 4, STAR 50%)','2 / 5' in rep and '4,0 / 5' in rep and '50%' in rep,rep[:120].replace('\n',' '))
    saved=pg.evaluate("JSON.parse(localStorage.getItem('career_arena_ecosystem_v1')).softSkills.sessions.length")
    ok('Soft: session saved to store',saved==1)
    pg.goto(url('dashboard')); ok('Journey: after soft session next step is Exam Arena',pg.locator('#journey-hero h2').inner_text().startswith('Exam Arena'))
    pg.goto(url('video-interview')); 
    ok('Generic interview flow untouched when soft not selected',pg.locator('#soft-setup.hidden').count()==1)
    # 14 numbers
    import glob as G
    bad=[f for f in G.glob(ROOT+'/pages/*.html') if re.search(r'Addım 0\d|MƏRHƏLƏ|Reytinq: \d\.\d',open(f,encoding='utf8').read())]
    ok('Numbers: no "Addım 01"/"MƏRHƏLƏ"/decimal-dot ratings',not bad,str(bad))
    # 15 new pages + auth flow + 404
    for p in ['login','register','forgot-password','privacy','terms']:
        pg=c.new_page(); errs=[]; pg.on('pageerror',lambda e,errs=errs:errs.append(str(e)))
        pg.goto(url(p)); pg.wait_for_timeout(150)
        ok(f'{p}: loads, no JS errors, has h1',not errs and pg.locator('h1').count()==1,'; '.join(errs)[:100]); pg.close()
    pg=c.new_page(); pg.goto(url('login')); pg.fill('#email','a@b.az'); pg.fill('#password','secret1')
    with pg.expect_navigation(timeout=4000): pg.locator('button[type=submit]').click()
    ok('Login (mock mode) → dashboard',pg.url.endswith('pages/dashboard.html'))
    pg=c.new_page(); pg.goto(url('login')); pg.fill('#email','a@b.az'); pg.fill('#password','abc'); pg.locator('button[type=submit]').click(); pg.wait_for_timeout(900)
    ok('Login: bad credentials show error, stay on page',pg.locator('#auth-error:not(.hidden)').count()==1 and 'login' in pg.url)
    pg=c.new_page(); pg.goto(f'file://{ROOT}/404.html'); ok('404 page renders',pg.locator('h1').inner_text()=='Səhifə tapılmadı')
    # 16 API layer
    pg=c.new_page(); pg.goto(url('dashboard'))
    code=pg.evaluate("CareerArenaApi.cv.get().then(()=>'ok',e=>e.code)")
    ok('API (mock mode): data calls reject NOT_IMPLEMENTED, no network',code=='NOT_IMPLEMENTED',str(code))
    b.close()
for r in res: print(*r)
print(f'\n{len(res)-fail}/{len(res)} passed')
