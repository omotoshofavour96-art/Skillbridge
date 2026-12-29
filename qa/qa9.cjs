const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:5173';
const EMAIL = 'qa.cloud@example.com';
const PASS = 'Bridge2026learn';

async function login(page) {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.getByLabel('Email address').fill(EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASS);
  await page.getByRole('button', { name: /^Sign in/i }).first().click();
  await page.waitForSelector('text=Learning Overview', { timeout: 20000 });
  await page.waitForTimeout(2500);
}

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 950 } })).newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  await login(page);

  // complete a mission (writes XP into the state that syncs)
  const mission = page.getByRole('button', { name: /Mark .*flashcards.* complete/i }).first();
  if (await mission.count()) {
    await mission.click();
    await page.waitForTimeout(3000);
  }
  const xpText = (await page.locator('text=/\\d+ XP/').first().innerText().catch(() => 'n/a')).trim();
  console.log('MISSION XP NOW:', xpText);

  // fresh device must see the same XP
  const b = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  b.on('pageerror', (e) => errors.push('B:' + String(e)));
  await login(b);
  const xpB = (await b.locator('text=/\\d+ XP/').first().innerText().catch(() => 'n/a')).trim();
  console.log('DEVICE B XP:', xpB);
  await b.screenshot({ path: 'qa/74-device-b-xp.png' });

  // password recovery screen: simulate arriving from the email link
  await page.evaluate(() => window.sessionStorage.setItem('skillbridge.recovery.v1', '1'));
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(4000);
  const body = await page.locator('body').innerText();
  console.log('RECOVERY SCREEN:', /Choose a new password/i.test(body));
  await page.screenshot({ path: 'qa/75-recovery.png' });
  // validation path only (no password change)
  await page.getByLabel('New password', { exact: true }).fill('short');
  await page.getByLabel('Confirm new password').fill('short');
  await page.getByRole('button', { name: /Save new password/i }).click();
  await page.waitForTimeout(1200);
  const alertText = await page.locator('[role="alert"]').first().innerText().catch(() => 'none');
  console.log('RECOVERY VALIDATION:', alertText.replace(/\n/g, ' '));

  // sign out returns to the auth screen
  await page.getByRole('button', { name: /Cancel/i }).click();
  await page.waitForTimeout(2500);
  const after = await page.locator('body').innerText();
  console.log('SIGN OUT -> AUTH SCREEN:', /Create your free account|Welcome back/i.test(after));
  await page.screenshot({ path: 'qa/76-signed-out.png' });

  await browser.close();
  console.log('ERRORS:', errors.length ? errors.slice(0, 6) : 'none');
})();
