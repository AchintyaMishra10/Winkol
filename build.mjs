import { readFile, writeFile, mkdir } from 'node:fs/promises';

const html = await readFile('index.html','utf8');
const prices = JSON.parse(await readFile('karnataka-prices.json','utf8'));
const drinkImages = JSON.parse(await readFile('drink-images.json','utf8'));
const bengaluruBeers = JSON.parse(await readFile('bengaluru-beers.json','utf8'));
const imageKeys = new Set([
  ...Object.values(drinkImages),
  ...bengaluruBeers.flatMap(item => item.asset ? [item.asset] : []),
]);
const drinkAssets = Object.fromEntries(await Promise.all(
  [...imageKeys].map(async key => [
    '/drinks/'+key+'.webp',
    (await readFile('drinks/'+key+'.webp')).toString('base64'),
  ]),
));
const api = (await readFile('api.mjs','utf8'))
  .replace("import prices from './karnataka-prices.json' with { type: 'json' };", () => 'const prices = '+JSON.stringify(prices)+';')
  .replace("import drinkImages from './drink-images.json' with { type: 'json' };", () => 'const drinkImages = '+JSON.stringify(drinkImages)+';')
  .replace("import bengaluruBeers from './bengaluru-beers.json' with { type: 'json' };", () => 'const bengaluruBeers = '+JSON.stringify(bengaluruBeers)+';')
  .replace('export async function api','async function api');
let image = '';
try { image = (await readFile('hero.webp')).toString('base64'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const worker = `
${api}
const html = ${JSON.stringify(html)};
const hero = ${JSON.stringify(image)};
const drinkAssets = ${JSON.stringify(drinkAssets)};
function serveImage(data) {
  return new Response(Uint8Array.from(atob(data), value => value.charCodeAt(0)), {
    headers: {'Content-Type':'image/webp','Cache-Control':'public, max-age=3600'},
  });
}
export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/')) return api(request,path);
    if (path === '/' && request.method === 'GET') return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8'}});
    if (request.method === 'GET' && path === '/hero.webp' && hero) return serveImage(hero);
    if (request.method === 'GET' && Object.hasOwn(drinkAssets,path)) return serveImage(drinkAssets[path]);
    return new Response('Page unavailable.', {status:404});
  }
};`;
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',worker);
