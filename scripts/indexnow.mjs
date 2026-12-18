// Sends every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver; Bing feeds DuckDuckGo/Yahoo/Ecosia).
// Key file: public/<KEY>.txt. Run after a deploy: node scripts/indexnow.mjs
const SITE = 'https://pdf-nova.com';
const KEY = '2e70160de97b149b9a590192916a7451';

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${urlList.length} URLs -> HTTP ${res.status}`);
if (res.status >= 400) process.exit(1);
