"""Katalogdan rehber sayfaları için ölçü/yük/devir özeti çıkarır → content/rehber/bearings.json"""
import json,re,collections,statistics as st
ix=json.load(open('public/catalog/index.json'))
want=re.compile(r'^(60\d\d|6[234]\d\d|6[0-2]\d|63\d|6[89]\d\d|16\d{3}|222\d\d|223\d\d|213\d\d|N[UJ][23]\d\d|NU10\d\d|30[23]\d\d|32[023]\d\d|72\d\d|73\d\d|3[23]\d\d|1[23]\d\d|22\d\d|511\d\d|512\d\d)(?![0-9.])')
det={}
def specs(r):
    if r[9] is None: return []
    if r[9] not in det: det[r[9]]=json.load(open(f'public/catalog/details-{r[9]}.json'))
    return det[r[9]].get(r[0],{}).get('specs',[])
def num(s,integer=False):
    m=re.search(r'\d[\d.,]*',s or '')
    if not m: return None
    v=m[0].rstrip('.,')
    if integer: return int(re.sub(r'\D','',v))
    return float(v.replace(',','.')) if len(re.findall('[.,]',v))<2 else None
g=collections.defaultdict(list)
for r in ix['rows']:
    c=r[1].replace(' ','').upper(); m=want.match(c)
    if m and ix['categories'][r[3]] in('Bilyalı rulmanlar','Makaralı rulmanlar','Eksenel rulmanlar'): g[m[1]].append((r,c))
out={}
def kn(a,lim):  # bazı kayıtlar N cinsinden girilmiş; kN'ye çevir
    a=[x/1000 if x>lim else x for x in a]
    m=st.median_low(a) if a else 0
    return [x for x in a if m*.6<=x<=m*1.5]
def med(a): return st.median_low(a) if a else None
for k,rs in g.items():
    dims=collections.Counter(tuple(r[4]) for r,_ in rs if r[4] and len(r[4])==3 and all(r[4]))
    if not dims: continue
    d=dims.most_common(1)[0][0]; C=[];C0=[];G=[];O=[];W=[];B=collections.defaultdict(set)
    for r,c in rs:
        if r[4] and tuple(r[4])!=d: continue
        b=ix['brands'][r[2]]
        if b!='Belirtilmemiş': B[b].add(r[1])
        for n,v in specs(r):
            l=n.lower(); 
            if re.search(r'c0|statik',l): x=num(v); x and C0.append(x)
            elif re.search(r'dinamik|ciso|\bcr\b|\[cr',l): x=num(v); x and C.append(x)
            elif 'hız' in l and 'gres' in l: x=num(v,1); x and x<200000 and G.append(x)
            elif 'hız' in l and ('yağ' in l): x=num(v,1); x and x<200000 and O.append(x)
            elif 'ağırlı' in l and 'kg' in (n+v).lower(): x=num(v); x and W.append(x)
    C=kn(C,.08*d[1]*d[2]);C0=kn(C0,.08*d[1]*d[2])
    out[k]=dict(d=d[0],D=d[1],B=d[2],C=med(C),Cmin=min(C,default=None),Cmax=max(C,default=None),C0=med(C0),g=med(G),o=med(O),w=med(W),n=len(rs),nc=len(C),brands={b:sorted(s)[:4] for b,s in sorted(B.items(),key=lambda t:(-len(t[1]),t[0]))[:10]},agree=dims[d]/sum(dims.values()))
json.dump(out,open('content/rehber/bearings.json','w'),ensure_ascii=False,indent=0,sort_keys=True)
print(len(out),sum(1 for v in out.values() if v['C'] and v['C0']))
for k in '608 6000 6205 6206 6305 6310 6214 6316 6905 16008 22212 22220 NU210 30206 32210 7208 3205 1208 51108'.split(): 
    v=out.get(k); print(k,v and [v[x] for x in 'd D B C Cmin Cmax C0 g o w n nc agree'.split()])
