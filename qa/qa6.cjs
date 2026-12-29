const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:5173';
const EMAIL = process.env.QA_EMAIL || 'qa.cloud@example.com';
const PASS = process.env.QA_PASS || 'Bridge2026learn';

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  // ---- sign in with the account created by qa5
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.getByLabel('Email address').fill(EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASS);
  await page.getByRole('button', { name: /^Sign in/i }).first().click();
  await page.waitForTimeout(4000);
  await page.screenshot({ path: 'qa/63-onboarding.png' });
  let body = await page.locator('body').innerText();
  console.log('AFTER SIGN IN:', body.includes('What are you working towards') ? 'onboarding' : body.slice(0, 120).replace(/\n/g, ' | '));

  // onboarding: pick a pathway
  if (body.includes('What are you working towards')) {
    await page.getByText('Graphic Design & Brand Identity').first().click();
    await page.waitForTimeout(400);
    await page.getByRole('button', { name: /Continue/i }).click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'qa/64-onboarding-2.png' });
    // rhythm step
    await page.getByRole('button', { name: /Continue/i }).click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: 'qa/65-onboarding-3.png' });
    // comfort step -> finish
    const finish = page.getByRole('button', { name: /Finish|Start learning|Enter workspace|Open my workspace|Enter SkillBridge/i }).first();
    if (await finish.count()) await finish.click();
    await page.waitForTimeout(4000);
  }

  await page.screenshot({ path: 'qa/66-workspace.png' });
  body = await page.locator('body').innerText();
  console.log('WORKSPACE OPEN:', /Learning Overview/.test(body));
  console.log('SYNC:', (body.match(/Saved|Saving|Offline copy|Lite mode|Data-saver/) || ['none'])[0]);
  console.log('NAME SHOWN:', /Amina/.test(body));

  // reload: session must persist (Supabase session in storage)
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(3500);
  const body3 = await page.locator('body').innerText();
  console.log('SESSION PERSISTED:', /Learning Overview/.test(body3));
  await page.screenshot({ path: 'qa/67-reload.png' });

  await browser.close();
  console.log('ERRORS:', errors.length ? errors.slice(0, 8) : 'none');
})();
