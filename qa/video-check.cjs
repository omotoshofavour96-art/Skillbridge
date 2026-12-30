/**
 * Verifies in-app video playback (official YouTube embeds) on the built bundle.
 */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });

  await page.getByRole('tab', { name: /create account/i }).click();
  await page.waitForTimeout(600);
  await page.locator('#signup-name').fill('Video Check');
  await page.locator('#signup-email').fill('video-check@skillbridge.test');
  await page.locator('#signup-password').fill('Bridge2026learn');
  await page.getByText(/I am here to learn/i).first().click().catch(() => {});
  const boxes = page.locator('input[type="checkbox"]');
  for (let i = 0; i < (await boxes.count()); i++) await boxes.nth(i).check({ force: true }).catch(() => {});
  await page.getByRole('button', { name: /create free account/i }).click();
  await page.waitForTimeout(3000);

  // onboarding
  for (let i = 0; i < 6; i++) {
    const next = page.getByRole('button', { name: /continue|next|finish|start|begin|open my|show me|enter|build my/i }).last();
    if (!(await next.count())) break;
    if (!(await next.isEnabled().catch(() => false))) {
      const cb = page.locator('input[type="checkbox"]:not(:checked)').first();
      if (await cb.count()) await cb.check({ force: true }).catch(() => {});
      await page.waitForTimeout(400);
    }
    if (!(await next.isEnabled().catch(() => false))) break;
    await next.click().catch(() => {});
    await page.waitForTimeout(1400);
  }

  // Lesson player
  await page.getByText('Lesson Player', { exact: false }).first().click().catch(() => {});
  await page.waitForTimeout(2500);

  const iframes = page.locator('iframe');
  const n = await iframes.count();
  console.log('IFRAME COUNT:', n);
  for (let i = 0; i < n; i++) {
    const src = await iframes.nth(i).getAttribute('src');
    const title = await iframes.nth(i).getAttribute('title');
    console.log('  src:', src, '| title:', (title || '').slice(0, 55));
  }
  const body = await page.content();
  console.log('NOCOOKIE EMBED PRESENT:', body.includes('youtube-nocookie.com/embed/'));
  console.log('VIEW-COUNT NOTICE:', /views and any earnings count on/i.test(body));
  console.log('OPEN VIDEO LINK:', /Open video/.test(body));

  await page.screenshot({ path: 'qa/screenshots/95-video-lesson.png' });

  // Pathways page: lesson totals
  await page.getByText('Pathways', { exact: false }).first().click().catch(() => {});
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'qa/screenshots/96-pathways-updated.png' });

  console.log('ERRORS:', errors.length ? errors.slice(0, 4) : 'none');
  await browser.close();
})();
