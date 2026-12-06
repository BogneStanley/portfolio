import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import { generateSeo, normalizeSiteUrl } from './generate-seo.mjs';

test('accepts only a canonical HTTPS origin', () => {
  assert.equal(normalizeSiteUrl('https://portfolio.example/'), 'https://portfolio.example');
  for (const value of [
    'http://example.com',
    'https://example.com/path',
    'https://user:pass@example.com',
    'https://example.com/?x=1',
    'https://example.com/#x',
  ]) {
    assert.throws(() => normalizeSiteUrl(value));
  }
});

test('uses the deployment domain on every generated page and omits 404 from the sitemap', async (context) => {
  const root = await mkdtemp(resolve(tmpdir(), 'portfolio-seo-'));
  context.after(() => rm(root, { recursive: true, force: true }));
  const source = await readFile(new URL('../src/index.html', import.meta.url), 'utf8');
  const routes = { '/': {}, '/projets': {}, '/projets/freemopay': {}, '/404': {} };

  for (const path of Object.keys(routes)) {
    const output = resolve(root, '.' + path, 'index.html');
    await mkdir(dirname(output), { recursive: true });
    await writeFile(
      output,
      source.replaceAll('https://stanley-bogne.me/', 'https://stanley-bogne.me' + path),
    );
  }

  await generateSeo(root, 'https://portfolio.example', routes);
  const detail = await readFile(resolve(root, 'projets/freemopay/index.html'), 'utf8');
  assert.match(detail, /rel="canonical" href="https:\/\/portfolio.example\/projets\/freemopay"/);
  assert.ok(!detail.includes('https://stanley-bogne.me'));
  const robots = await readFile(resolve(root, 'robots.txt'), 'utf8');
  assert.match(robots, /Sitemap: https:\/\/portfolio.example\/sitemap.xml/);
  const sitemap = await readFile(resolve(root, 'sitemap.xml'), 'utf8');
  assert.match(sitemap, /<loc>https:\/\/portfolio.example\/projets\/freemopay<\/loc>/);
  assert.ok(!sitemap.includes('/404'));
});
