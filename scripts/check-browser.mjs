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

async function scrollStory(page, progress) {
  await page.locator('.home-story').evaluate((story, fraction) => {
    const rect = story.getBoundingClientRect();
    window.scrollTo(0, scrollY + rect.top + (rect.height - innerHeight) * fraction);
  }, progress);
}

function storyContentFits(content) {
  return (
    content.getBoundingClientRect().bottom < content.nextElementSibling.getBoundingClientRect().top
  );
}

async function checkStory(page, label) {
  await open(page, '/');
  const story = page.locator('.home-story[data-staged]');
  await story.waitFor();
  const active = story.locator('[data-current]');
  assert.equal(await active.getAttribute('id'), 'presentation');
  assert.equal(await page.locator('.home-story canvas').count(), 0);
  assert.equal(
    await page.locator('#home-title').evaluate((title) => {
      const box = title.getBoundingClientRect();
      const frame = title.closest('section').getBoundingClientRect();
      return Math.abs(box.left + box.width / 2 - frame.left - frame.width / 2) < 2;
    }),
    true,
  );

  const stage = story.locator('.home-stage');
  await scrollStory(page, 0.25);
  await page.waitForFunction(() => {
    const opacity = (id) => Number(getComputedStyle(document.getElementById(id)).opacity);
    return (
      opacity('presentation') > 0 &&
      opacity('selection') > 0 &&
      Number(document.querySelector('feDisplacementMap').getAttribute('scale')) > 0 &&
      Number(getComputedStyle(document.getElementById('selection-title')).opacity) > 0
    );
  });
  const transitionTop = (await stage.boundingBox()).y;
  const pausedFrame = () =>
    page.evaluate(() => ({
      scrollY,
      displacement: document.querySelector('feDisplacementMap').getAttribute('scale'),
      incomingOpacity: getComputedStyle(document.getElementById('selection-title')).opacity,
    }));
  const frame = await pausedFrame();
  // Wait longer than the old snap delay and animation to catch any automatic advance.
  await page.waitForTimeout(850);
  assert.deepEqual(await pausedFrame(), frame, 'Pausing the scroll must hold the current frame');

  await scrollStory(page, 0.5);
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('#selection .scene-cue')).opacity === '1',
  );
  assert.equal(await active.getAttribute('id'), 'selection');
  assert.ok(Math.abs((await stage.boundingBox()).y - transitionTop) < 2, 'The stage stays fixed');
  assert.ok(
    await page.locator('.selection-content').evaluate(storyContentFits),
    'The projects and the scene navigation must fit without overlapping',
  );
  await audit(page, label + ' projets choisis');

  await scrollStory(page, 1);
  await page.waitForFunction(
    () => getComputedStyle(document.getElementById('contact-accueil')).opacity === '1',
  );
  assert.equal(await active.getAttribute('id'), 'contact-accueil');
  await audit(page, label + ' invitation au contact');

  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForFunction(
    () => getComputedStyle(document.getElementById('presentation')).opacity === '1',
  );
  const next = page.getByRole('link', { name: 'Défiler', exact: true });
  await next.focus();
  await page.keyboard.press('Tab');
  await page.waitForFunction(
    () => document.activeElement.closest('[data-home-panel]')?.id === 'selection',
  );
  await page.locator('#selection[data-current]').waitFor();
  await page.waitForFunction(
    () => getComputedStyle(document.getElementById('selection')).opacity === '1',
  );
  await page.goto('about:blank');
  await open(page, '/#selection');
  await page.locator('#selection[data-current]').waitFor();
  await page.getByRole('link', { name: 'Continuer', exact: true }).click();
  await page.waitForURL('**/#contact-accueil');
  await page.locator('#contact-accueil[data-current]').waitFor();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await story.waitFor({ state: 'detached' });
  assert.equal(
    await page.locator('#selection').evaluate((panel) => getComputedStyle(panel).opacity),
    '1',
  );
  await page.emulateMedia({ reducedMotion: 'no-preference' });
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
  assert.equal(await page.locator('.home-story[data-staged]').count(), 0);
  await page.keyboard.press('Tab');
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent.trim()),
    'Aller au contenu',
  );
  await audit(page, 'accueil ordinateur');

  const animationContext = await browser.newContext({ viewport: { width: 1440, height: 920 } });
  const animationDesktop = await animationContext.newPage();
  animationDesktop.on('pageerror', (error) => errors.push(error.message));
  await checkStory(animationDesktop, 'accueil ordinateur');
  await animationDesktop.setViewportSize({ width: 1440, height: 560 });
  await animationDesktop.goto('about:blank');
  await open(animationDesktop, '/');
  await animationDesktop.locator('.home-story[data-staged]').waitFor();
  await scrollStory(animationDesktop, 0.5);
  await animationDesktop.locator('#selection[data-current]').waitFor();
  assert.ok(
    await animationDesktop.locator('.selection-content').evaluate(storyContentFits),
    'The projects also fit with a short desktop viewport',
  );
  await animationContext.close();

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
  await checkStory(phone, 'accueil mobile');
  await phone.goto('about:blank');
  for (const path of ['/', '/projets', '/projets/freemopay', '/profil', '/contact']) {
    await open(phone, path);
    await checkWidth(phone);
    await audit(phone, `mobile ${path}`);
  }
  await phone.getByRole('button', { name: 'Assistant', exact: true }).click();
  const mobileDialog = phone.getByRole('dialog');
  await mobileDialog.getByLabel('Votre question').waitFor();
  await mobileDialog.evaluate(async (dialog) => {
    await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
  });
  await audit(phone, 'assistant mobile');

  assert.deepEqual(errors, []);
  console.log(
    'Transitions d’accueil, navigation, mouvement réduit, fallback 3D, focus et presse-papiers validés.',
  );
} finally {
  await browser.close();
}
