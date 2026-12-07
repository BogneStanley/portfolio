import assert from 'node:assert/strict';
import sharp from 'sharp';
import { APPLICATIONS, PROJECTS, WINDOW_PATHS } from '../src/app/data/portfolio.ts';
import {
  SHARE_IMAGE_HEIGHT,
  SHARE_IMAGE_WIDTH,
  shareImagePath,
} from '../src/app/seo/share-images.ts';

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
const main = html.match(/src="([^"]*main-[^\"]+\.js)"/)[1];
const bundle = await request(main, { headers: { 'Accept-Encoding': 'gzip' } });
assert.equal(bundle.status, 200);
assert.equal(bundle.headers.get('content-encoding'), 'gzip');
assert.match(bundle.headers.get('cache-control'), /max-age=31536000, immutable/);
assert.equal(bundle.headers.get('x-content-type-options'), 'nosniff');
assert.ok((await bundle.text()).length > 1000);
const missing = await request('/missing-asset.js');
assert.equal(missing.status, 404);
const route = await request('/a-client-route');
assert.equal(route.status, 404);
assert.equal(route.headers.get('cache-control'), 'no-cache');
assert.ok((await route.text()).includes('Page introuvable'));
const projects = await request('/projets');
assert.equal(projects.status, 200);
assert.equal(projects.redirected, false);
assert.match(await projects.text(), /href="\/projets\/freemopay"/);
const detail = await request('/projets/freemopay');
assert.equal(detail.status, 200);
const detailHtml = await detail.text();
assert.match(detailHtml, /<title>FreemoPay \| Bogne Stanley<\/title>/);
assert.match(detailHtml, /<link rel="canonical" href="https:\/\/[^"/]+\/projets\/freemopay">/);
assert.match(detailHtml, /Contribution personnelle/);
assert.equal((await request('/projets/projet-inconnu')).status, 404);
assert.match(await (await request('/assistant')).text(), /name="robots" content="noindex, follow"/);
const image = await request('/social-preview.png');
assert.equal(image.status, 200);
assert.match(image.headers.get('content-type'), /^image\/png/);
assert.match(image.headers.get('cache-control'), /max-age=3600/);
const robots = await request('/robots.txt');
assert.equal(robots.status, 200);
assert.equal(robots.headers.get('cache-control'), 'no-cache');
const robotsText = await robots.text();
assert.match(robotsText, /Sitemap: https:\/\//);
const sitemap = await request('/sitemap.xml');
assert.equal(sitemap.status, 200);
const sitemapText = await sitemap.text();
assert.match(sitemapText, /<loc>https:\/\/[^<]+\/projets\/freemopay<\/loc>/);
assert.doesNotMatch(sitemapText, /\/(?:assistant|parametres)</);

const sharePaths = [
  '/',
  ...APPLICATIONS.map(({ id }) => `/${WINDOW_PATHS[id]}`),
  ...PROJECTS.map(({ id }) => `/${WINDOW_PATHS.projects}/${id}`),
];

const previews = await Promise.all(
  sharePaths.map(async (path) => {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.equal(response.redirected, false, path);
    const html = await response.text();
    const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
    const metadata = (attribute, name) => {
      const matches = [
        ...head.matchAll(new RegExp(`<meta ${attribute}="${name}" content="([^"]+)"`, 'g')),
      ];
      assert.equal(matches.length, 1, `${path} · ${name}`);
      return matches[0][1];
    };
    const title = metadata('property', 'og:title');
    const description = metadata('property', 'og:description');
    const previewUrl = new URL(metadata('property', 'og:url'));
    const image = metadata('property', 'og:image');
    const imageUrl = new URL(image);
    assert.equal(previewUrl.protocol, 'https:', path);
    assert.equal(previewUrl.pathname, path);
    assert.equal(imageUrl.origin, previewUrl.origin, path);
    assert.equal(imageUrl.pathname, shareImagePath(path.slice(1)), path);
    assert.equal(metadata('name', 'twitter:title'), title, path);
    assert.equal(metadata('name', 'twitter:description'), description, path);
    assert.equal(metadata('name', 'twitter:image'), image, path);

    const artwork = await request(imageUrl.pathname);
    assert.equal(artwork.status, 200, image);
    assert.equal(artwork.headers.get('content-type'), metadata('property', 'og:image:type'), image);
    const { width, height } = await sharp(Buffer.from(await artwork.arrayBuffer())).metadata();
    assert.deepEqual([width, height], [SHARE_IMAGE_WIDTH, SHARE_IMAGE_HEIGHT], image);
    assert.equal(metadata('property', 'og:image:width'), String(width), image);
    assert.equal(metadata('property', 'og:image:height'), String(height), image);
    return { title, description, image };
  }),
);

for (const field of ['title', 'description', 'image']) {
  assert.equal(new Set(previews.map((preview) => preview[field])).size, sharePaths.length, field);
}

console.log(
  `HTTP validé pour ${sharePaths.length} aperçus de partage, le SEO, le cache et les 404.`,
);
