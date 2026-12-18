import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,readFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {build,arts,legacy} from '../../scripts/rehber/build.mjs';
test('rehber: 600 makale (TR + EN), benzersiz başlık/açıklama, geçerli iç linkler, hreflang ve JSON-LD',async()=>{
 const out=await mkdtemp(join(tmpdir(),'rehber-')),urls=await build(out),set=new Set(urls),seen={tr:[new Set(),new Set()],en:[new Set(),new Set()]},linked=new Set();
 const app=new Set(['/','/urunler','/teknik-arama','/teklif','/akademi',...legacy.map(l=>'/akademi/'+l[0])]);for(const x of [...app])app.add(x==='/'?'/en/':'/en'+x);
 assert.equal(arts.length,600);
 const en=urls.filter(u=>u.startsWith('/en/'));assert.equal(en.length,urls.length/2);assert.ok(en.length>=600);
 for(const u of urls){const h=await readFile(join(out,u+'.html'),'utf8'),lang=u.startsWith('/en/')?'en':'tr',tr=u.replace(/^\/en/,'');
  assert.ok(!/undefined|NaN|Infinity|\[object/.test(h),u+' bozuk değer');assert.equal((h.match(/<h1>/g)||[]).length,1,u);
  assert.ok(h.includes(`<html lang="${lang}">`),u);assert.ok(h.includes(`<link rel="canonical" href="https://`)&&h.match(/rel="canonical" href="https:\/\/[^/]+([^"]*)"/)[1]===u,u+' canonical');
  for(const [hl,p] of [['tr',tr],['en','/en'+tr],['x-default',tr]])assert.match(h,new RegExp(`hreflang="${hl}" href="https://[^/]+${p.replace(/[/.]/g,'\\$&')}"`),u+' hreflang '+hl);
  assert.ok(h.includes(`og:locale" content="${lang==='en'?'en_US':'tr_TR'}"`),u);
  const t=h.match(/<title>(.*?)<\/title>/)[1],d=h.match(/name="description" content="(.*?)"/)[1],[titles,descs]=seen[lang];assert.ok(!titles.has(t),t);assert.ok(!descs.has(d),u+d);titles.add(t);descs.add(d);
  const ld=JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1]);for(const n of ld['@graph'])if(n.inLanguage)assert.equal(n.inLanguage,lang,u);
  for(const [,x] of h.matchAll(/href="(\/[^"?]*)/g)){if(/^\/(brand|rehber-assets)\//.test(x))continue;if(lang==='en')assert.ok(x.startsWith('/en/'),u+' → '+x);if(app.has(x))continue;assert.ok(set.has(x),u+' → '+x);if(x!==u)linked.add(x);}}
 for(const a of arts){await readFile(join(out,'rehber-assets/foto/'+(a.foto||'bilyali')+'.webp'));if(a.svg)for(const p of ['akademi-gorsel/','akademi-gorsel/en/'])assert.ok(!/NaN|undefined/.test(await readFile(join(out,p+a.slug+'.svg'),'utf8')),p+a.slug)}
 for(const u of urls)assert.ok(linked.has(u),'linksiz '+u);
 const cards=JSON.parse(await readFile(join(out,'akademi-rehber.en.json'),'utf8')),trCards=JSON.parse(await readFile(join(out,'akademi-rehber.json'),'utf8'));
 assert.equal(cards.length,trCards.length);for(const c of cards){assert.ok(c.u.startsWith('/en/akademi/')&&set.has(c.u),c.u);assert.ok(c.t&&c.c&&c.d&&c.i,c.u)}
 const map=await readFile(join(out,'rehber-sitemap.xml'),'utf8');assert.equal((map.match(/<loc>/g)||[]).length,urls.length);assert.ok(map.includes('hreflang="en"'));
});
