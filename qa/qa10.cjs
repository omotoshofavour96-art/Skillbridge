const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:5173';
const EMAIL = 'qa.admin2@example.com';
const PASS = 'Bridge2026learn';

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 950 } })).newPage();
  page.on('pageerror', (e) => errors.push(String(e)));

  // 1) wrong password
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.getByLabel('Email address').fill('qa.cloud@example.com');
  await page.getByLabel('Password', { exact: true }).fill('NotThePassword1');
  await page.getByRole('button', { name: /^Sign in/i }).first().click();
  await page.waitForTimeout(3000);
  const alert = await page.locator('[role="alert"]').first().innerText().catch(() => 'none');
  console.log('WRONG PASSWORD:', alert.replace(/\n/g, ' ').slice(0, 100));
  await page.screenshot({ path: 'qa/77-wrong-password.png' });

  // 2) admin sign-up with wrong code
  await page.getByRole('tab', { name: 'Create account' }).click();
  await page.getByLabel('Full name').fill('Tunde Balogun');
  await page.getByLabel('Email address').fill(EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASS);
  await page.getByRole('radio', { name: /I run a workspace/i }).check().catch(async () => {
    await page.getByText('I run a workspace').first().click();
  });
  await page.waitForTimeout(400);
  const codeInput = page.getByLabel(/access code/i).first();
  await codeInput.fill('WRONG-CODE');
  const terms = page.getByRole('checkbox').first();
  if (await terms.count()) await terms.check();
  await page.getByRole('button', { name: /Create free account/i }).click();
  await page.waitForTimeout(3500);
  const alert2 = await page.locator('[role="alert"]').first().innerText().catch(() => 'none');
  console.log('BAD ADMIN CODE:', alert2.replace(/\n/g, ' ').slice(0, 110));
  await page.screenshot({ path: 'qa/78-bad-code.png' });

  // 3) correct code
  await codeInput.fill('SKIBRIDGE-TEAM');
  await page.getByRole('button', { name: /Create free account/i }).click();
  await page.waitForTimeout(2500);
  const alert3 = await page.locator('[role="alert"]').first().innerText().catch(() => 'none');
  console.log('AFTER TYPO:', alert3.replace(/\n/g, ' ').slice(0, 90));

  await page.getByLabel(/access code/i).first().fill('SKILLBRIDGE-TEAM');
  await page.getByRole('button', { name: /Create free account/i }).click();
  await page.waitForTimeout(5000);
  const body = await page.locator('body').innerText();
  console.log('ADMIN SIGNUP ->', body.includes('What are you working towards') ? 'onboarding' : body.slice(0, 80).replace(/\n/g, ' | '));
  await page.screenshot({ path: 'qa/79-admin-signup.png' });
  await browser.close();
  console.log('ERRORS:', errors.length ? errors.slice(0, 5) : 'none');
})();
