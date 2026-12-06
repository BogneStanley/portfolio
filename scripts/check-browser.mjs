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

async function waitForSweep(page, name, hidden) {
  await page.waitForFunction(
    ({ name, hidden }) => {
      const wipe = document.querySelector('.scene-wipe--' + name);
      const style = getComputedStyle(wipe);
      const bounds = style.clipPath.match(/^inset\(([^)]+)\)$/)?.[1];
      const covered = bounds?.split(/\s+/).some((edge) => Number.parseFloat(edge) > 1);
      const next = document.querySelector(hidden);
      let opacity = 1;
      for (
        let element = next;
        element && element.closest('.home-stage');
        element = element.parentElement
      ) {
        opacity *= Number(getComputedStyle(element).opacity);
      }
      return Number(style.opacity) > 0 && covered && opacity <= 0.01;
    },
    { name, hidden },
  );
}

async function waitForLetters(heading) {
  await heading.locator('.scene-letter').first().waitFor({ state: 'attached' });
  assert.ok((await heading.locator('.scene-letter').count()) > 4);
  await heading.page().waitForFunction(
    (id) => {
      const title = document.getElementById(id);
      return [...title.querySelectorAll('.scene-letter')].every((letter) => {
        let opacity = 1;
        for (
          let element = letter;
          element && element.closest('.home-stage');
          element = element.parentElement
        ) {
          opacity *= Number(getComputedStyle(element).opacity);
        }
        return opacity > 0.98;
      });
    },
    await heading.getAttribute('id'),
  );
}

async function waitForProjectCaption(page, index) {
  await waitForLetters(page.locator('.project-slide').nth(index).locator('.project-caption h3'));
  await page.waitForFunction((index) => {
    const slide = document.querySelectorAll('.project-slide')[index];
    const image = slide.querySelector('.project-image').getBoundingClientRect();
    const caption = slide.querySelector('.project-caption');
    const link = caption.querySelector('a');
    const box = caption.getBoundingClientRect();
    const stacked = matchMedia('(max-width: 43rem)').matches;
    const captionFollowsImage = stacked
      ? box.top >= image.top + image.height * 0.85 &&
        Math.abs(box.left + box.width / 2 - image.left - image.width / 2) < 25
      : box.left > image.left + image.width * 0.65;
    return (
      slide.hasAttribute('data-current') &&
      Number(getComputedStyle(caption).opacity) > 0.95 &&
      Number(getComputedStyle(link).opacity) > 0.95 &&
      captionFollowsImage
    );
  }, index);
}

async function checkStory(page, label) {
  await open(page, '/');
  const story = page.locator('.home-story[data-staged]');
  await story.waitFor();
  const hero = story.locator('.hero');
  const projects = story.locator('.selection');
  const slides = projects.locator('.project-slide');
  const firstImage = slides.first().locator('.project-image');
  const heroArt = hero.locator('img.hero-image');
  const mobile = await page.evaluate(() => matchMedia('(max-width: 43rem)').matches);
  assert.equal(await slides.count(), 4);
  assert.equal(await hero.locator('.technologies').count(), 0);
  assert.doesNotMatch(await hero.innerText(), /Yaoundé|Cameroun/i);
  assert.equal(await hero.getAttribute('data-current'), '');
  await hero.getByRole('heading', { name: /Bogne Stanley/ }).waitFor();
  await heroArt.waitFor();
  assert.equal(await heroArt.getAttribute('alt'), '');
  assert.equal(await heroArt.getAttribute('fetchpriority'), 'high');
  assert.match(await heroArt.getAttribute('src'), /\/studio\/steel-study\.webp$/);
  assert.ok(
    await heroArt.evaluate(async (image) => {
      await image.decode();
      return image.naturalWidth;
    }),
  );
  await checkWidth(page);
  const beat = (time) => scrollStory(page, time / 8.8);

  await beat(0.48);
  await waitForSweep(page, 'hero', '#selection-title .scene-letter');
  const transitionFrame = () =>
    story.evaluate((element) => ({
      scrollY,
      wipe: getComputedStyle(element.querySelector('.scene-wipe--hero')).clipPath,
    }));
  const frame = await transitionFrame();
  await page.waitForTimeout(850);
  assert.deepEqual(await transitionFrame(), frame, 'Pausing the scroll holds the current frame');
  await beat(0.39);
  await page.waitForFunction(
    (clip) => getComputedStyle(document.querySelector('.scene-wipe--hero')).clipPath !== clip,
    frame.wipe,
  );

  await beat(1.23);
  await page.waitForFunction(() => {
    const letters = [...document.querySelectorAll('#selection-title .scene-letter')];
    const opacities = letters.map((letter) => Number(getComputedStyle(letter).opacity));
    return Math.min(...opacities) < 0.5 && Math.max(...opacities) > 0.5;
  });
  await beat(1.4);
  await waitForLetters(projects.getByRole('heading', { name: /Projets choisis/ }));
  await beat(1.81);
  await page.waitForFunction(() => {
    const gallery = document.querySelector('.project-gallery').getBoundingClientRect();
    const image = document.querySelector('.project-image');
    const box = image.getBoundingClientRect();
    return (
      Number(getComputedStyle(image).opacity) > 0.9 &&
      Math.abs(box.left + box.width / 2 - (gallery.left + gallery.width / 2)) < 25
    );
  });
  const centered = await firstImage.boundingBox();
  await beat(2.3);
  await waitForProjectCaption(page, 0);
  const settled = await firstImage.boundingBox();
  assert.ok(
    mobile ? settled.y < centered.y - 8 : settled.x < centered.x - 24,
    mobile ? 'The image moves above the mobile caption' : 'The image slides left',
  );
  await checkWidth(page);
  await audit(page, label + ' projets choisis');

  await beat(2.93);
  await page.waitForFunction(() => {
    const [first, second] = document.querySelectorAll('.project-image');
    const gallery = document.querySelector('.project-gallery').getBoundingClientRect();
    const next = second.getBoundingClientRect();
    return (
      first.getBoundingClientRect().right <= 1 &&
      Math.abs(next.left + next.width / 2 - gallery.left - gallery.width / 2) < 25 &&
      Number(getComputedStyle(second).opacity) > 0.9
    );
  });
  for (const [index, time] of [
    [1, 3.42],
    [2, 4.54],
    [3, 5.66],
  ]) {
    await beat(time);
    await waitForProjectCaption(page, index);
  }

  await beat(6.3);
  await waitForSweep(page, 'projects', '#home-contact-title .scene-letter');
  await beat(6.98);
  await page.waitForFunction(() => {
    const letters = [...document.querySelectorAll('#home-contact-title .scene-letter')];
    const opacity = (element) => Number(getComputedStyle(element).opacity);
    return (
      letters.some((letter) => opacity(letter) === 1) &&
      letters.some((letter) => opacity(letter) < 0.9) &&
      opacity(document.querySelector('.home-contact .action')) === 0
    );
  });
  await beat(7.22);
  await waitForLetters(story.locator('#home-contact-title'));
  await story.getByRole('link', { name: 'Me contacter', exact: true }).waitFor();
  await page.waitForFunction(
    () => Number(getComputedStyle(document.querySelector('.home-contact .action')).opacity) > 0.98,
  );
  await audit(page, label + ' invitation au contact');
  await beat(7.64);
  await waitForSweep(page, 'contact', '#home-footer-title .scene-letter');
  await beat(8.7);
  await waitForLetters(story.locator('#home-footer-title'));
  await story
    .locator('.home-footer[data-current]')
    .getByRole('link', { name: /LinkedIn/ })
    .waitFor();
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.home-footer address .scene-letter')].every(
      (letter) => Number(getComputedStyle(letter).opacity) > 0.98,
    ),
  );
  await audit(page, label + ' pied de page');

  await page.evaluate(() => scrollTo(0, 0));
  await story.locator('.hero[data-current]').waitFor();
  await page.waitForFunction(
    () => getComputedStyle(document.querySelector('.hero-content')).opacity === '1',
  );
  await page.getByRole('link', { name: 'Défiler', exact: true }).focus();
  await page.keyboard.press('Tab');
  await page.waitForFunction(() =>
    document.activeElement.textContent.trim().startsWith('Tous les projets'),
  );
  await page.keyboard.press('Tab');
  await projects.locator('.project-slide[data-current]').waitFor();
  await page.goto('about:blank');
  await open(page, '/#selection');
  await waitForLetters(projects.getByRole('heading', { name: /Projets choisis/ }));
  await page.goto('about:blank');
  await open(page, '/#contact-accueil');
  await story.locator('.home-contact[data-current]').waitFor();
  await waitForLetters(story.locator('#home-contact-title'));
  await page.goto('about:blank');
  await open(page, '/#coordonnees');
  await story.locator('.home-footer[data-current]').waitFor();
  await waitForLetters(story.locator('#home-footer-title'));

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await story.waitFor({ state: 'detached' });
  const staticSlides = page.locator('.project-slide');
  assert.equal(await staticSlides.count(), 4);
  assert.ok(
    await staticSlides.evaluateAll((slides) =>
      slides.every((slide) => {
        const image = getComputedStyle(slide.querySelector('.project-image'));
        const caption = getComputedStyle(slide.querySelector('.project-caption'));
        return image.transform === 'none' && image.opacity === '1' && caption.opacity === '1';
      }),
    ),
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
