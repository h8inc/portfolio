"""The 12-apartment and 11-home site plans, and the apartment floor plans."""
import os
import re
SRC=os.environ['BRESTNIK_HOUSES']+'/out/'; OUT='public/assets/brestnik/'
T=re.compile(r'<text([^>]*)>(.*?)</text>',re.S)
strip=lambda x:re.sub('<[^>]+>','',x).strip()
F='font-family="Helvetica Neue,Helvetica,Arial,sans-serif"'
def view(s,vb):
    x,y,w,h=vb
    return re.sub(r'<svg [^>]*>',f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x} {y} {w} {h}" {F}>',s,count=1)
def done(n,s):
    s=re.sub(r'<!--.*?-->','',s,flags=re.S); s=re.sub(r'<(title|desc)>.*?</\1>','',s,flags=re.S)
    left=set(re.findall('[А-Яа-я]+',s)); assert not left,(n,left); assert not re.search(r'\d{5}\.\d+\.\d+',s)
    open(OUT+n,'w').write(s); print(n,len(s)//1024,'KB')
def lab(x,y,t,size=22,w=700,c='#130F25',rot=''): return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{w}" fill="{c}" text-anchor="middle"{rot}>{t}</text>'
def box(x,y,w,h): return f'<rect x="{x-w/2}" y="{y-h/2}" width="{w}" height="{h}" rx="8" fill="#ffffff" fill-opacity="0.92"/>'
def clean(s):
    s=re.sub(r'<rect[^>]*rx="2\.4"[^>]*fill-opacity[^>]*/>','',s); s=re.sub(r'<rect[^>]*rx="3\.6"[^>]*fill-opacity[^>]*/>','',s)
    s=re.sub(r'<rect[^>]*height="22" fill="#ffffff" fill-opacity="0\.85"/>','',s)
    def ln(m):
        a=m.group(0); y=re.search(r'\by1="([\d.]+)"',a)
        return '' if y and 810<float(y.group(1))<860 and re.search(r'stroke="#[bc][0-9a-f]{5}"',a) else a
    return re.sub(r'<line[^>]*/>',ln,s)
road=lab(103,560,'ROAD',17,600,'#5a5a5a',' transform="rotate(-90 103 560)"')
VB=(78,184,1522,704)
# 12 apartments
s=clean(T.sub('',open(SRC+'2blocks-own-stairs-12homes/28-20-blokove-situatsia.svg').read()))
g=''
for x,y,m in [(224,479,66),(243,785,69),(792,438,50),(792,748,55),(951,484,56),(959,785,68),(1511,390,54),(1511,796,66)]: g+=box(x,y,82,32)+lab(x,y+7,f'{m} m²',20)
for x in (537,1254): g+=box(x,625,180,44)+lab(x,633,'6 apartments',24)
done('blocks-12.svg',view(s.replace('</svg>',g+'<rect x="60" y="150" width="68" height="770" fill="#d9d9d3"/>'+road+'</svg>'),VB))
# 11 homes
s=clean(T.sub('',open(SRC+'2blocks-turning-head-variants/28-20-obrashtalo-a3f-situatsia.svg').read()))
g=box(537,625,180,44)+lab(537,633,'6 apartments',24)
for x,m in ((1073,111),(1330,132)): g+=box(x,718,190,66)+lab(x,714,'Garden home',22)+lab(x,739,f'{m} m² garden',18,400)
g+=box(1262,560,290,34)+lab(1262,567,'3 homes upstairs, with roofs',19)
g+=lab(1440,300,'Room to turn',22)+lab(1440,326,'a car around',22)
done('latest-11.svg',view(s.replace('</svg>',g+road+'</svg>'),VB))
# apartments, floor by floor
D={'ПАРТЕР':'GROUND FLOOR','ЕТАЖ 2':'MIDDLE FLOOR','ЕТАЖ 3':'TOP FLOOR','ПОКРИВ':'ROOF','ап. 3':'to top','ап. 2':'to middle','към покрива':'to roof','Коридор':'Hallway','Перално':'Laundry','Баня':'Bathroom','Техн.':'Utility','Килер':'Pantry','Гардероб':'Wardrobe','Баня род.':'En suite','Родителска спалня':'Main bedroom','Дневна, кухня, трапезария':'Living, kitchen, dining','Стълба ап. 3':'Stairs','Стълба ап. 2':'Stairs','Стълба':'Stairs','Зимна градина ап. 2':'Winter garden','Спалня 2':'Bedroom 2','Спалня 3':'Bedroom 3','Склад / винарна':'Store','Кухня':'Kitchen','Антре':'Hall','Към покрива':'To the roof','Стълба към покрива':'Stairs','Килер / преддверие':'Pantry','плъзгащ се капак':'sliding hatch','ФВ':'solar panels','Тераса ап. 3':'Terrace'}
Sub={110.0:'Apartment 1 · 108 m² and a garden',569.5:'Apartment 2 · 119 m² and a garden',1029.0:'Apartment 3 · 131 m²',1488.6:'Apartment 3 · its own terrace'}
def f(m):
    a,x=m.group(1),strip(m.group(2)); y=float(re.search(r'\by="([\d.-]+)"',a).group(1)); X=float(re.search(r'\bx="([\d.-]+)"',a).group(1))
    if y>840 or y<140: return ''
    if abs(y-164)<1: x=Sub[X]
    elif x in D: x=D[x]
    elif x.startswith('балкон'): x='balcony'
    elif re.fullmatch(r'[\d,]+ м²',x): x=x.replace(',','.').replace('м²','m²')
    elif re.fullmatch(r'[\d,]+',x): x=x.replace(',','.')
    else: print('drop',x); return ''
    return f'<text{a}>{x}</text>'
s=T.sub(f,open(SRC+'2blocks-own-stairs-12homes/28-20-blokove-sektsia.svg').read())
s=s.replace('</svg>','<rect x="60" y="842" width="1800" height="480" fill="#ffffff"/></svg>')
done('apartment-plans.svg',view(s,(62,126,1790,714)))
