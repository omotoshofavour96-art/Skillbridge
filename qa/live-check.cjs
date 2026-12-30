const { chromium } = require('playwright');
const LIVE = 'https://skillbridge-sigma-three.vercel.app';
const EMAIL = 'live-check@skillbridge.test';
const PASS = 'LiveBuild2026x';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 140)); });

  const res = await page.goto(LIVE, { waitUntil: 'networkidle' });
  console.log('HTTP:', res.status());
  console.log('SIGN-IN RENDERED:', /Welcome back/i.test(await page.locator('body').innerText()));
  await page.screenshot({ path: 'qa/screenshots/91-vercel-live.png' });

  // real account creation against Supabase, from the Vercel origin
  await page.getByRole('tab', { name: 'Create account' }).click();
  await page.getByLabel('Full name').fill('Live Check');
  await page.getByLabel('Email address').fill(EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASS);
  const terms = page.getByRole('checkbox').first();
  if (await terms.count()) await terms.check();
  await page.getByRole('button', { name: /Create free account/i }).click();
  await page.waitForTimeout(5000);

  const body = await page.locator('body').innerText();
  console.log('ACCOUNT CREATED -> ONBOARDING:', /What are you working towards/i.test(body));
  await page.screenshot({ path: 'qa/screenshots/92-vercel-onboarding.png' });

  // finish onboarding
  if (/What are you working towards/i.test(body)) {
    await page.getByText('Frontend Web Engineering').first().click();
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: /Continue/i }).click();
    await page.waitForTimeout(700);
    await page.getByRole('button', { name: /Continue/i }).click();
    await page.waitForTimeout(700);
    await page.getByRole('button', { name: /Enter SkillBridge/i }).click();
    await page.waitForTimeout(4500);
  }
  const ws = await page.locator('body').innerText();
  console.log('WORKSPACE OPENED:', /Learning Overview/i.test(ws));
  console.log('SYNC PILL:', (ws.match(/Saved|Saving|Offline copy/) || ['none'])[0]);
  await page.screenshot({ path: 'qa/screenshots/93-vercel-workspace.png' });

  // reload: session should persist on the deployed domain
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(3500);
  console.log('SESSION PERSISTS AFTER RELOAD:', /Learning Overview/i.test(await page.locator('body').innerText()));

  await browser.close();
  console.log('ERRORS:', errors.length ? errors.slice(0, 5) : 'none');
})();
