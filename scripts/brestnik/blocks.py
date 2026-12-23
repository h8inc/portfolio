"""The first 12-apartment site plan."""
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
