import assert from 'node:assert/strict';

const base = new URL(process.argv[2] || 'http://127.0.0.1:8080');
async function request(path, options) {
  return fetch(new URL(path, base), { ...options, signal: AbortSignal.timeout(10000) });
}

const health = await request('/healthz');
assert.equal(health.status, 200);
assert.equal((await health.text()).trim(), 'ok');

const page = await request('/');
assert.equal(page.status, 200);
assert.equal(page.headers.get('cache-control'), 'no-cache');
assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
const html = await page.text();
const heroHeading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1];
assert.ok(heroHeading, 'The home heading must be present in the prerendered HTML');
assert.match(heroHeading.replace(/<[^>]*>/g, ' ').trim(), /^Bogne\s+Stanley$/);
assert.match(html, /property="og:image"/);
const main = html.match(/src="([^"]*main-[^"]+\.js)"/)?.[1];
assert.ok(main, 'The HTML must link to the hashed main bundle');
const bundle = await request(main, { headers: { 'Accept-Encoding': 'gzip' } });
assert.equal(bundle.status, 200);
assert.equal(bundle.headers.get('content-encoding'), 'gzip');
assert.match(bundle.headers.get('cache-control'), /max-age=31536000, immutable/);
assert.equal(bundle.headers.get('x-content-type-options'), 'nosniff');
assert.ok((await bundle.text()).length > 1000);

const index = await request('/projets');
assert.equal(index.status, 200);
assert.match(await index.text(), /Tous les projets/);
const detail = await request('/projets/freemopay');
assert.equal(detail.status, 200);
assert.equal(detail.headers.get('cache-control'), 'no-cache');
const detailHtml = await detail.text();
assert.match(detailHtml, /<title>FreemoPay — Bogne Stanley<\/title>/);
assert.match(detailHtml, /rel="canonical" href="https:\/\/[^"]+\/projets\/freemopay"/);
assert.match(detailHtml, /<h1[^>]*>FreemoPay<\/h1>/);
assert.match(detailHtml, /Ma contribution/);

for (const path of ['/inaccessible', '/projets/projet-inconnu']) {
  const missing = await request(path);
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Page introuvable/);
}
const missingAsset = await request('/missing-asset.js');
assert.equal(missingAsset.status, 404);
assert.doesNotMatch(await missingAsset.text(), /<app-root/);

const image = await request('/social-preview.png');
assert.equal(image.status, 200);
assert.match(image.headers.get('content-type'), /^image\/png/);
assert.match(image.headers.get('cache-control'), /max-age=3600/);
const robots = await request('/robots.txt');
assert.equal(robots.status, 200);
assert.equal(robots.headers.get('cache-control'), 'no-cache');
assert.match(await robots.text(), /Sitemap: https:\/\//);
const sitemap = await request('/sitemap.xml');
assert.equal(sitemap.status, 200);
const xml = await sitemap.text();
assert.equal((xml.match(/<loc>/g) ?? []).length, 20);
assert.match(xml, /\/projets\/freemopay<\/loc>/);
assert.doesNotMatch(xml, /\/404/);
console.log('HTTP validé : santé, pages prérendues, SEO, assets, cache, gzip et 404.');
