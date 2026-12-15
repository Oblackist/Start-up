import re,glob,os
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..'))
# role-aware dark values: (as background/border/etc, as text)
BG={'surface':'#161D1B','surface-page':'#0F1513','surface-subtle':'#1F2A26','surface-muted':'#2A3631','on-surface':'#E6EDEA','on-surface-muted':'#A9B4AF',
 'primary-tint':'#1F2A26','primary-container':'#1B3B31','on-primary-container':'#BCEDDC','gold-container':'#3A2F14','on-gold-container':'#FFE9BD',
 'success-container':'#173D33','on-success-container':'#BCEDDC','warning-container':'#3A2F14','on-warning-container':'#FFE9BD',
 'error-container':'#4A1F1B','on-error-container':'#FFDAD5','outline':'#7C8782','outline-subtle':'#2A3631','forest-green':'#2F5D50','primary':'#2F5D50',
 'forest-green-hover':'#3A7364','gold-accent':'#CFAA5B','gold-text':'#E0BE78','success':'#3A7364','warning':'#E0BE78','error':'#FF8A80'}
TX=dict(BG); TX.update({'forest-green':'#8CC9B2','primary':'#8CC9B2','forest-green-hover':'#A6D8C5','gold-text':'#E0BE78','success':'#8CC9B2','warning':'#E0BE78',
 'on-surface':'#E6EDEA','on-surface-muted':'#A9B4AF','outline':'#8E9994','error':'#FF8A80'})
BORDER=dict(BG); BORDER.update({'forest-green':'#4C8F7A','primary':'#4C8F7A','gold-text':'#8A6D2C','gold-accent':'#CFAA5B','success':'#4C8F7A','warning':'#8A6D2C'})
TOK=sorted(BG,key=len,reverse=True)
tokre='|'.join(re.escape(x) for x in TOK)
cls=re.compile(r'(?<![\w-])((?:(?:hover|focus|focus-visible|active|disabled|group-hover|sm|md|lg|xl|placeholder|peer-checked|aria-selected):)*)(bg|text|border|ring|fill|stroke|placeholder|outline|accent|from|to|via|divide)-('+tokre+r')(?:/(\d{1,3}))?(?![\w-])')
used=set()
files=glob.glob(f'{ROOT}/pages/*.html')+[f'{ROOT}/index.html']+glob.glob(f'{ROOT}/assets/js/*.js')
for f in files:
    for m in cls.finditer(open(f,encoding='utf8').read()): used.add(m.group(0))
def esc(c): return re.sub(r'([^\w-])',r'\\\1',c)
def rgba(h,a):
    h=h.lstrip('#');r,g,b=int(h[0:2],16),int(h[2:4],16),int(h[4:6],16);return f'rgba({r},{g},{b},{int(a)/100})'
MQ={'sm':'(min-width:640px)','md':'(min-width:768px)','lg':'(min-width:1024px)','xl':'(min-width:1280px)'}
rules=[];skipped=0
for u in sorted(used):
    m=cls.fullmatch(u); variants=[v for v in m.group(1).split(':') if v]; kind,tok,op=m.group(2),m.group(3),m.group(4)
    if 'peer-checked' in variants or 'aria-selected' in variants: skipped+=1; continue
    table={'text':TX,'border':BORDER,'divide':BORDER}.get(kind,BG)
    val=table[tok]
    if op: val=rgba(val,op)
    prop={'bg':'background-color','text':'color','border':'border-color','fill':'fill','stroke':'stroke','outline':'outline-color','accent':'accent-color','divide':None,'ring':None,'placeholder':'color','from':None,'to':None,'via':None}[kind]
    sel='html.dark .'+esc(u)
    mq=None;pseudo='';grp=False
    for v in variants:
        if v in MQ: mq=MQ[v]
        elif v=='hover': pseudo+=':hover'
        elif v=='focus': pseudo+=':focus'
        elif v=='focus-visible': pseudo+=':focus-visible'
        elif v=='active': pseudo+=':active'
        elif v=='disabled': pseudo+=':disabled'
        elif v=='group-hover': grp=True
        elif v=='placeholder': pseudo+='::placeholder'
    if kind=='placeholder': pseudo+='::placeholder'
    if grp: sel='html.dark .group:hover .'+esc(u)
    else: sel+=pseudo
    if kind=='ring': body=f'--tw-ring-color:{val}!important'
    elif kind=='divide': sel=sel+' > :not([hidden]) ~ :not([hidden])'; body=f'border-color:{val}!important'
    elif kind in('from','to','via'): body={'from':f'--tw-gradient-from:{val}!important','to':f'--tw-gradient-to:{val}!important','via':f'--tw-gradient-stops:var(--tw-gradient-from),{val},var(--tw-gradient-to)!important'}[kind]
    else: body=f'{prop}:{val}!important'
    r=f'{sel}{{{body}}}'
    rules.append(f'@media {mq}{{{r}}}' if mq else r)
css='''/* Dark theme — generated from the color utilities actually used (tools: build/make_dark.py).
   Brand: forest green #2F5D50 stays the button color; text greens lighten for contrast. */
html.dark{color-scheme:dark}
html.dark body{background:#0F1513;color:#E6EDEA}
html.dark ::selection{background:#2F5D50;color:#fff}
html.dark input,html.dark select,html.dark textarea{color:#E6EDEA}
html.dark ::placeholder{color:#7C8782}
html.dark .ca-modal__card{background:#161D1B;border-color:#2A3631}
html.dark .ca-btn--ghost{background:#161D1B;color:#8CC9B2;border-color:#2A3631}
html.dark .ca-btn--ghost:hover{background:#1F2A26}
html.dark .ca-toast{background:#E6EDEA;color:#161D1B}
html.dark [style*="background:#fff"],html.dark [style*="background: #fff"]{background:#161D1B!important}
'''+'\n'.join(rules)+'\n'
open(f'{ROOT}/assets/css/dark.css','w',encoding='utf8').write(css)
print(len(used),'classes,',len(rules),'rules,',skipped,'skipped')
