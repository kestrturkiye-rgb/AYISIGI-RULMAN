import test from 'node:test';import assert from 'node:assert/strict';
import {mkdtemp,readFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';
import {build,arts} from '../../scripts/rehber/build.mjs';
test('rehber: 200 makale, benzersiz başlık/açıklama, geçerli iç linkler ve JSON-LD',async()=>{
 const out=await mkdtemp(join(tmpdir(),'rehber-')),urls=await build(out),set=new Set(urls),titles=new Set(),descs=new Set(),linked=new Set();
 const app=new Set(['/','/urunler','/teknik-arama','/akademi','/teklif']);
 assert.equal(arts.length,200);
 for(const u of urls){const h=await readFile(join(out,u+'.html'),'utf8');
  assert.ok(!/undefined|NaN|Infinity|\[object/.test(h),u+' bozuk değer');assert.equal((h.match(/<h1>/g)||[]).length,1,u);
  const t=h.match(/<title>(.*?)<\/title>/)[1],d=h.match(/name="description" content="(.*?)"/)[1];assert.ok(!titles.has(t),t);assert.ok(!descs.has(d),u+d);titles.add(t);descs.add(d);
  JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1]);
  for(const [,x] of h.matchAll(/href="(\/[^"?]*)/g)){if(/^\/(brand|rehber-assets)\//.test(x)||app.has(x))continue;assert.ok(set.has(x),u+' → '+x);if(x!==u)linked.add(x);}}
 for(const u of urls)assert.ok(linked.has(u),'linksiz '+u);
});
