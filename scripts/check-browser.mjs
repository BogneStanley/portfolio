import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base = new URL(process.argv[2] || 'http://127.0.0.1:8080');
const browser = await chromium.launch({ channel: process.env.PORTFOLIO_BROWSER_CHANNEL });
const errors = [];

async function open(page, path, status = 200) {
  const response = await page.goto(new URL(path, base).href);
  assert.equal(response.status(), status, path);
  await page.locator('main h1').waitFor();
}

async function audit(page, label) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  assert.deepEqual(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) })),
    [],
    label,
  );
  console.log(`Axe · ${label}`);
}

async function checkWidth(page) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
}

try {
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 920 },
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await desktop.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await open(page, '/');
  assert.equal(await page.locator('.mesh-stage canvas').count(), 0);
  await page.keyboard.press('Tab');
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent.trim()),
    'Aller au contenu',
  );
  await audit(page, 'accueil ordinateur');

  await open(page, '/projets');
  const projects = await page
    .locator('#index a')
    .evaluateAll((links) => links.map((link) => link.pathname));
  assert.equal(projects.length, 16);
  assert.equal(new Set(projects).size, 16);
  assert.equal(await page.locator('.chapter').count(), 4);
  const index = page.locator('#index');
  await page.getByRole('link', { name: 'Aller à l’index' }).click();
  await page.waitForFunction(
    () => Math.abs(document.querySelector('#index').getBoundingClientRect().top) < 70,
  );
  await page.getByLabel('Catégorie', { exact: true }).selectOption('backend');
  assert.equal(await index.locator('a').count(), 1);
  const initialScroll = await page.evaluate(() => scrollY);
  await index.getByRole('link', { name: /Kusa/ }).click();
  await page.waitForURL('**/projets/kusa');
  await page.goBack();
  await index.getByRole('link', { name: /Kusa/ }).waitFor();
  assert.equal(await index.locator('a').count(), 1);
  await page.waitForFunction((expected) => Math.abs(scrollY - expected) < 100, initialScroll);
  await page.getByLabel('Catégorie', { exact: true }).selectOption('all');
  await audit(page, 'index des projets');

  for (const path of projects) {
    await open(page, path);
    assert.equal(
      await page.locator('link[rel="canonical"]').evaluate((link) => new URL(link.href).pathname),
      path,
    );
    assert.equal((await page.locator('main figure img').count()) >= 1, true, path);
    await audit(page, path);
  }

  await open(page, '/profil');
  assert.equal(await page.getByRole('link', { name: /Télécharger le CV/ }).count(), 1);
  await audit(page, 'profil');
  await open(page, '/contact');
  await page.getByRole('button', { name: 'Copier l’adresse' }).click();
  await page.getByText('Adresse copiée.').waitFor();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /@/);
  await audit(page, 'contact');

  const assistant = page.getByRole('button', { name: 'Assistant', exact: true });
  await assistant.click();
  const dialog = page.getByRole('dialog', { name: 'Assistant' });
  await dialog.getByLabel('Votre question').fill('Parle-moi de FreemoPay');
  await dialog.getByRole('button', { name: 'Envoyer' }).click();
  await dialog.getByRole('link', { name: 'FreemoPay' }).waitFor();
  await audit(page, 'assistant ouvert');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await page.waitForFunction(
    () =>
      document.activeElement.id === '' &&
      document.activeElement.getAttribute('aria-controls') === 'assistant-dialog',
  );
  await assistant.click();
  await dialog.getByRole('link', { name: 'FreemoPay' }).click();
  await page.waitForURL('**/projets/freemopay');
  await dialog.waitFor({ state: 'hidden' });
  await open(page, '/projets/introuvable', 404);
  await audit(page, 'page introuvable');

  const mobile = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  await mobile.addInitScript(() =>
    Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined }),
  );
  const phone = await mobile.newPage();
  phone.on('pageerror', (error) => errors.push(error.message));
  for (const path of ['/', '/projets', '/projets/freemopay', '/profil', '/contact']) {
    await open(phone, path);
    await checkWidth(phone);
    await audit(phone, `mobile ${path}`);
  }
  await phone.getByRole('button', { name: 'Assistant', exact: true }).click();
  await phone.getByRole('dialog').getByLabel('Votre question').waitFor();
  await audit(phone, 'assistant mobile');

  const slow = await desktop.newPage();
  await slow.route('**/visuals/mesh.webp', async (route) => {
    await new Promise((done) => setTimeout(done, 2300));
    await route.continue();
  });
  await slow.goto(new URL('/', base).href, { waitUntil: 'domcontentloaded' });
  await slow.getByText('Chargement du visuel').waitFor();
  assert.equal(await slow.getByRole('link', { name: 'Voir les projets' }).isEnabled(), true);
  await slow.getByText('Chargement du visuel').waitFor({ state: 'hidden', timeout: 1250 });
  assert.deepEqual(errors, []);
  console.log(
    'Navigation, mouvement réduit, fallback 3D, focus, presse-papiers et réseau lent validés.',
  );
} finally {
  await browser.close();
}
