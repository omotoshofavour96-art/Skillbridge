/**
 * Post-patch smoke test for the admin-code change.
 * Runs against the freshly built single-file bundle served on :8080.
 */
const { chromium } = require('playwright');

(async () => {
  const base = 'http://127.0.0.1:8080/';
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));

  const res = await page.goto(base, { waitUntil: 'networkidle', timeout: 60000 });
  console.log('HTTP:', res.status());

  const headline = (await page.locator('h1').first().innerText()).replace(/\s+/g, ' ').trim();
  console.log('HEADLINE:', headline.slice(0, 60));

  const html = await page.content();
  console.log('OLD CODE LEAKED IN DOM:', html.includes('SKILLBRIDGE-TEAM'));
  console.log('NEW CODE LEAKED IN DOM:', html.includes('BRIDGE-KEEPER'));

  // Open sign-up and pick the administrator role to inspect the hint copy.
  const signUp = page.getByRole('button', { name: /create (an )?account|sign up|get started/i }).first();
  if (await signUp.count()) {
    await signUp.click().catch(() => {});
    await page.waitForTimeout(800);
  }
  const adminOption = page.getByText(/Administrator/i).first();
  console.log('ADMIN ROLE VISIBLE:', (await adminOption.count()) > 0);
  if (await adminOption.count()) {
    await adminOption.click().catch(() => {});
    await page.waitForTimeout(600);
    const body = await page.content();
    console.log('HINT SAYS "never printed":', /never\s+printed|workspace owner/i.test(body));
  }

  console.log('CONSOLE ERRORS:', errors.length ? errors.slice(0, 3) : 'none');
  await page.screenshot({ path: 'qa/screenshots/94-postpatch.png', fullPage: false });
  await browser.close();
})();
