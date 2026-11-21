import { readFile, writeFile, mkdir } from 'node:fs/promises';

const html = await readFile('index.html','utf8');
const prices = JSON.parse(await readFile('karnataka-prices.json','utf8'));
const api = (await readFile('api.mjs','utf8'))
  .replace("import prices from './karnataka-prices.json' with { type: 'json' };", () => 'const prices = '+JSON.stringify(prices)+';')
  .replace('export async function api','async function api');
let image = '';
try { image = (await readFile('hero.webp')).toString('base64'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const worker = `
${api}
const html = ${JSON.stringify(html)};
const hero = ${JSON.stringify(image)};
export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/')) return api(request,path);
    if (path === '/' && request.method === 'GET') return new Response(html,{headers:{'Content-Type':'text/html;charset=utf-8'}});
    if (path === '/hero.webp' && hero) return new Response(Uint8Array.from(atob(hero), value => value.charCodeAt(0)),{headers:{'Content-Type':'image/webp','Cache-Control':'public, max-age=3600'}});
    return new Response('Page unavailable.', {status:404});
  }
};`;
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js',worker);
