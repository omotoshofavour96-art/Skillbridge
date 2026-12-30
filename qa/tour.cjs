/**
 * Screenshot tour of SkillBridge — runs against the local static build on :8080.
 * Creates a throwaway learner, captures every main view, then leaves cleanup to the caller.
 */
const { chromium } = require('playwright');
const fs = require('fs');

const EMAIL = 'tour-preview@skillbridge.test';
const PASS = 'Bridge2026learn';
const OUT = 'qa/tour';

const manifest = [];
const shot = async (page, name) => {
  fs.mkdirSync(OUT, { recursive: true });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  let title = '';
  try {
    title = (await page.locator('h1').first().innerText({ timeout: 1500 })).replace(/\s+/g, ' ').trim();
  } catch {
    try { title = (await page.locator('h2').first().innerText({ timeout: 1500 })).replace(/\s+/g, ' ').trim(); } catch { title = ''; }
  }
  manifest.push({ file: name, title });
  console.log('shot:', name, '|', title.slice(0, 50));
  fs.writeFileSync(`${OUT}/manifest.json`, JSON.stringify(manifest, null, 2));
};

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await shot(page, '01-landing');

  // Scroll the landing page so the features section is visible too
  await page.evaluate(() => window.scrollTo(0, 600));
  await shot(page, '02-landing-features');
  await page.evaluate(() => window.scrollTo(0, 0));

  // Sign-up
  await page.getByRole('tab', { name: /create account/i }).click();
  await page.waitForTimeout(800);
  await shot(page, '03-signup-empty');

  await page.locator('#signup-name').fill('Amara Okafor');
  await page.locator('#signup-email').fill(EMAIL);
  await page.locator('#signup-password').fill(PASS);
  const roleCard = page.getByText(/I am here to learn/i).first();
  if (await roleCard.count()) await roleCard.click().catch(() => {});
  await page.waitForTimeout(300);

  const boxes = page.locator('input[type="checkbox"]');
  const n = await boxes.count();
  for (let i = 0; i < n; i++) await boxes.nth(i).check({ force: true }).catch(() => {});
  await shot(page, '04-signup-filled');

  await page.getByRole('button', { name: /create free account/i }).click();
  await page.waitForTimeout(3000);
  await shot(page, '05-onboarding-a');

  // Onboarding — pick options then click the primary button up to 5 times
  for (let i = 1; i <= 5; i++) {
    const next = page.getByRole('button', { name: /continue|next|finish|start|begin|open my|show me|enter|build my/i }).last();
    if (!(await next.count())) break;

    if (!(await next.isEnabled().catch(() => false))) {
      // tick the first untouched checkbox, else click the first selectable card
      const cb = page.locator('input[type="checkbox"]:not(:checked)').first();
      if (await cb.count()) await cb.check({ force: true }).catch(() => {});
      else {
        const card = page.locator('button[aria-pressed="false"]').first();
        if (await card.count()) await card.click().catch(() => {});
      }
      await page.waitForTimeout(500);
    }
    await shot(page, `06-onboarding-${i}`);
    if (!(await next.isEnabled().catch(() => false))) { console.log('stuck at step', i); break; }
    await next.click({ timeout: 6000 }).catch(() => {});
    await page.waitForTimeout(1600);
  }
  await shot(page, '07-workspace');

  // Sidebar views
  const views = [
    ['Overview', '08-overview'],
    ['Pathways', '09-pathways'],
    ['Lesson Player', '10-lesson'],
    ['Practice & Pace', '11-practice'],
    ['Study Rooms', '12-study-rooms'],
    ['Portfolio & Certs', '13-portfolio'],
  ];
  for (const [label, file] of views) {
    const btn = page.getByText(label, { exact: false }).first();
    if (!(await btn.count())) { console.log('missing nav:', label); continue; }
    await btn.click().catch(() => {});
    await shot(page, file);
  }

  // Lesson studio: open a pathway then a lesson if possible
  const pathway = page.getByRole('button', { name: /^Pathways/i }).first();
  if (await pathway.count()) {
    await pathway.click().catch(() => {});
    await page.waitForTimeout(900);
    const card = page.locator('button, a').filter({ hasText: /lesson|module|start|open/i }).first();
    if (await card.count()) { await card.click().catch(() => {}); await shot(page, '14-pathway-detail'); }
  }

  // Account modal
  const account = page.getByRole('button', { name: /account|profile/i }).first();
  if (await account.count()) {
    await account.click().catch(() => {});
    await shot(page, '15-account');
  }

  console.log('PAGE ERRORS:', errors.length ? errors.slice(0, 3) : 'none');
  await browser.close();
})();
