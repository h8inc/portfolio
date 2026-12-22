"""The empty plot, its limits and the house floor plans."""
import os
import re
SRC=os.environ['BRESTNIK_APP']+'/public/28-20/assets/'; OUT='public/assets/brestnik/'
T=re.compile(r'<text([^>]*)>(.*?)</text>',re.S)
def strip(x): return re.sub('<[^>]+>','',x).strip()
def y(a): return float(re.search(r'\by="([\d.]+)"',a).group(1))
def view(s,vb):
    x0,y0,w,h=vb
    s=re.sub(r'<svg [^>]*>',f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x0} {y0} {w} {h}" font-family="Helvetica Neue,Helvetica,Arial,sans-serif">',s,count=1)
    return s
def done(name,s):
    left=set(re.findall('[А-Яа-я]+',s)); assert not left,(name,left)
    open(OUT+name,'w').write(s); print(name,len(s)//1024,'KB')
def tint(s): return re.sub(r'(<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="[\d.]+" )fill="#dcdcda"',r'\1fill="#FFD3B8"',s)
# floor plans
D={'ПАРТЕР И ДВОР':'GROUND FLOOR','ЕТАЖ 2':'UPPER FLOOR','ПОКРИВ — ТЕРАСА':'ROOF TERRACE','преден двор':'front garden','покрита тераса под етаж 2':'covered terrace','нагоре':'up','надолу':'down','покрив':'roof','ТВ':'TV','WC и душ':'WC, shower','Техн.':'Utility','Антре':'Hall','Кабинет':'Study','Килер':'Pantry','Дневна, кухня, трапезария':'Living, kitchen, dining','Баня':'Bathroom','Спалня 2':'Bedroom 2','Спалня 3':'Bedroom 3','Коридор':'Landing','Склад':'Store','Гардеробна':'Wardrobe','Баня род.':'En suite','Родителска спалня':'Main bedroom','пергола':'pergola','фотоволтаици':'solar panels','стъклен покрив':'glass roof','Зимна градина':'Winter garden','Тераса':'Terrace'}
s=open(SRC+'k6-kashta.svg').read()
def f(m):
    a,x=m.group(1),strip(m.group(2))
    if y(a)>650 and not x.startswith(('ДВОР 8','покрита')): return ''
    if x.startswith('ДВОР 8'): x='GARDEN · 77 m²'
    elif x in D: x=D[x]
    elif re.fullmatch(r'[\d,]+ м²',x): x=x.replace(',','.').replace('м²','m²')
    elif re.fullmatch(r'[\d,]+ × [\d,]+ м',x): x=x.replace(',','.').replace(' м',' m')
    elif re.fullmatch(r'[\d,]+',x): x=x.replace(',','.')
    else: return ''
    return f'<text{a}>{x}</text>'
s=T.sub(f,s); s=s.replace('</svg>','<rect x="500" y="652" width="800" height="400" fill="#ffffff"/></svg>')
done('floor-plans.svg',view(s,(62,126,1150,672)))
# empty plot, and what is left of it: same coordinates as the site plans
road='<rect x="58.7" y="206" width="53.3" height="390" fill="#ececea"/><text x="85" y="401" font-size="17" fill="#5a5a5a" text-anchor="middle" transform="rotate(-90 85 401)">ROAD</text>'
def lab(x,yy,t,c='#130F25',size=17,w=600): return f'<text x="{x}" y="{yy}" font-size="{size}" font-weight="{w}" fill="{c}" text-anchor="middle">{t}</text>'
head='<svg x="0"><rect x="0" y="0" width="1100" height="1000" fill="#ffffff"/>'
done('plot.svg',view(head+road+'<rect x="112" y="214" width="815" height="373" fill="#eef3e6" stroke="#141414" stroke-width="2.5"/>'+lab(519,396,'1,800 m²',size=44,w=700)+lab(519,430,'62.7 × 28.7 m of farmland','#5f5a4f',19,400)+'</svg>',(50,206,886,390)))
c='#B91C1C'
done('limits.svg',view(head+'<defs><pattern id="h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V8" stroke="#B91C1C" stroke-width="2"/></pattern></defs>'+road
+'<rect x="112" y="214" width="815" height="373" fill="#eef3e6"/><rect x="112" y="214" width="29.2" height="373" fill="url(#h)" opacity=".55"/>'
+'<rect x="141.2" y="253" width="785.8" height="45.5" fill="#dedcd6"/>'+lab(534,282,'Lane and parking',size=18)
+'<rect x="206" y="331" width="656" height="217" fill="#FFD3B8" stroke="#FF6B00" stroke-width="2.5" stroke-dasharray="9 6"/>'+lab(534,436,'Room left to build in',size=26,w=700)
+'<rect x="112" y="214" width="815" height="373" fill="none" stroke="#141414" stroke-width="2.5"/>'
+f'<text x="174" y="440" font-size="16" font-weight="600" fill="{c}" text-anchor="middle" transform="rotate(-90 174 440)">Lost to road widening</text>'
+lab(534,574,'3 m from the neighbours',c,16)+f'<text x="894" y="440" font-size="16" font-weight="600" fill="{c}" text-anchor="middle" transform="rotate(-90 894 440)">5 m at the back</text>'+'</svg>',(50,206,886,390)))
