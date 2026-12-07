import { readdir, readFile, writeFile } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_SITE_URL = 'https://stanley-bogne.me';

export function normalizeSiteUrl(value) {
  const url = new URL(value);
  if (
    url.protocol !== 'https:' ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      'SITE_URL doit être une origine HTTPS, sans chemin, identifiants, paramètres ni fragment.',
    );
  }
  return url.origin;
}

export async function generateSeo(outputDirectory, siteUrl) {
  const origin = normalizeSiteUrl(siteUrl);
  const files = await readdir(outputDirectory, { recursive: true, withFileTypes: true });
  const pages = await Promise.all(
    files
      .filter((file) => file.isFile() && /^index(?:\.csr)?\.html$/.test(file.name))
      .map(async (file) => {
        const path = resolve(file.parentPath, file.name);
        const html = (await readFile(path, 'utf8')).replaceAll(DEFAULT_SITE_URL, origin);
        await writeFile(path, html);
        const robots = html.match(/<meta\b[^>]*\bname="robots"[^>]*>/i)?.[0] ?? '';
        if (file.name !== 'index.html' || /\bnoindex\b/i.test(robots)) return null;
        return `${origin}/${relative(outputDirectory, file.parentPath).split(sep).map(encodeURIComponent).join('/')}`;
      }),
  );
  const urls = pages.filter(Boolean).sort();
  if (!urls.includes(`${origin}/`))
    throw new Error('Page d’accueil indexable introuvable dans le build.');
  await writeFile(
    resolve(outputDirectory, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
  );
  await writeFile(
    resolve(outputDirectory, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}\n</urlset>\n`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await generateSeo(resolve('dist/portfolio/browser'), process.env.SITE_URL || DEFAULT_SITE_URL);
}
