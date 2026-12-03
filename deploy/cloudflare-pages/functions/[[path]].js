// Cloudflare Pages yönlendiricisi. _routes.json yalnızca /api/* ve /sitemap* isteklerini buraya gönderir;
// diğer tüm sayfalar statik dosya (SPA) olarak sunulur ve fonksiyon kotası harcamaz.
import {runNodeHandler} from '../lib/node-adapter.js';
import authHandler from '../api/auth/[action].mjs';
import collectHandler from '../api/collect.mjs';
import quoteHandler from '../api/quote.mjs';
import publicHandler from '../api/public.mjs';
import {publicRpc} from '../api/_public.mjs';

// Genel site verisi (~72 KB) her sayfa açılışında Supabase'den çekiliyordu ve ücretsiz plandaki
// aylık 5 GB veri çıkışının neredeyse tamamını harcıyordu. Burada Cloudflare kenar önbelleğinde
// kısa süre tutulur; admin değişiklikleri en geç SITE_DATA_TTL saniye sonra görünür.
const SITE_DATA_TTL = 60;
async function siteData(context) {
 const cache = globalThis.caches?.default;
 const key = new Request(new URL('/api/site-data', context.request.url).toString());
 const hit = cache && await cache.match(key);
 if (hit) return hit;
 let site;
 try { site = await publicRpc('get_public_site'); } catch {
  return new Response(JSON.stringify({error: 'Site verisi alınamadı.'}), {status: 503, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}});
 }
 const response = new Response(JSON.stringify(site), {headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': `public, max-age=0, s-maxage=${SITE_DATA_TTL}`}});
 if (cache) context.waitUntil(cache.put(key, response.clone()));
 return response;
}

const AUTH_ACTIONS = /^\/api\/auth\/(session|login|logout|signup|recover|callback|password|delete-account)\/?$/;
const SITEMAP = /^\/(sitemap\.xml|sitemap-pages\.xml|sitemap-products-[0-9]+\.xml)$/;

export async function onRequest(context) {
 const {pathname} = new URL(context.request.url);
 const auth = pathname.match(AUTH_ACTIONS);
 if (auth) return runNodeHandler(authHandler, context, {query: {action: auth[1]}});
 if (pathname === '/api/site-data' && context.request.method === 'GET') return siteData(context);
 if (pathname === '/api/collect') return runNodeHandler(collectHandler, context);
 if (pathname === '/api/quote') return runNodeHandler(quoteHandler, context);
 const sitemap = pathname.match(SITEMAP);
 if (sitemap) return runNodeHandler(publicHandler, context, {query: {path: '/' + sitemap[1]}});
 if (pathname.startsWith('/api/')) return new Response(JSON.stringify({error: 'Bulunamadı.'}), {status: 404, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}});
 return context.next();
}
