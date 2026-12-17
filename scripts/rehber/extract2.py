"""Keçe ölçüleri, markaların katalog dağılımı ve marka bazlı yük değerleri → content/rehber/extra.json"""
import json,re,collections,statistics as st,sys
sys.argv=['x'];src=open('scripts/rehber/extract.py').read().split("g=collections.defaultdict")[0]
exec(src)
B=ix['brands'];C=ix['categories'];R=ix['rows']
base=json.load(open('content/rehber/bearings.json'))
seal=collections.defaultdict(set)
for r in R:
    if C[r[3]]=='Sızdırmazlık elemanları':
        m=re.match(r'^(\d{1,3}(?:\.\d)?)[xX](\d{2,3}(?:\.\d)?)[xX](\d{1,2}(?:\.\d)?)(?![\d.])',r[1])
        if m:
            d,D,b=map(float,m.groups())
            if d<D<d*3+20 and 4<=b<=20: seal[int(d) if d==int(d) else d].add((D,b))
brands={};cap=collections.defaultdict(lambda:collections.defaultdict(list))
for i,b in enumerate(B):
    rows=[r for r in R if r[2]==i]
    if len(rows)<3 or b=='Belirtilmemiş': continue
    cats=collections.Counter(C[r[3]] for r in rows)
    ex={c:[r[1] for r in rows if C[r[3]]==c][:200][::max(1,min(200,n)//5)][:5] for c,n in cats.most_common(8)}
    brands[b]=dict(n=len(rows),cats=cats.most_common(8),ex=ex)
for r in R:
    c=r[1].replace(' ','').upper();m=want.match(c);b=B[r[2]]
    if not m or b=='Belirtilmemiş' or m[1] not in base or not base[m[1]]['C']: continue
    for n,v in specs(r):
        l=n.lower()
        if re.search(r'dinamik|ciso|\bcr\b|\[cr',l) and not re.search('c0|statik',l):
            x=num(v)
            if x:
                if x>.08*base[m[1]]['D']*base[m[1]]['B']:x/=1000
                if .6<x/base[m[1]]['C']<1.5: cap[b][m[1]].append(x)
json.dump(dict(seal={str(k):sorted(v) for k,v in sorted(seal.items(),key=lambda t:float(t[0]))},brands=brands,cap={b:{k:st.median_low(v) for k,v in sorted(x.items())} for b,x in cap.items()}),open('content/rehber/extra.json','w'),ensure_ascii=False)
