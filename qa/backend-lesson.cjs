const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  // sign in with the account created by the previous run
  await p.locator('#signin-email').fill('backend-check@skillbridge.test').catch(()=>{});
  const pw = p.locator('input[type="password"]').first();
  await pw.fill('Bridge2026learn');
  await p.getByRole('button', { name: /^sign in/i }).first().click().catch(()=>{});
  await p.waitForTimeout(3000);
  if (await p.getByText('Pathways', { exact: false }).count()) {
    await p.getByText('Pathways', { exact: false }).first().click();
    await p.waitForTimeout(1500);
  }
  // find the Backend card and open it
  const preview = p.getByRole('button', { name: /preview pathway/i }).first();
  console.log('PREVIEW BUTTONS:', await p.getByRole('button', { name: /preview pathway/i }).count());
  if (await preview.count()) { await preview.click(); await p.waitForTimeout(1800); }
  await p.screenshot({ path: 'qa/screenshots/98b-backend-detail.png' });
  const lessonLink = p.getByText(/Your First Node\.js Server/i).first();
  console.log('NODE LESSON VISIBLE:', await lessonLink.count());
  if (await lessonLink.count()) { await lessonLink.click(); await p.waitForTimeout(2200); }
  const n = await p.locator('iframe').count();
  console.log('IFRAMES:', n);
  for (let i = 0; i < n; i++) console.log('  src:', await p.locator('iframe').nth(i).getAttribute('src'));
  await p.screenshot({ path: 'qa/screenshots/99b-backend-lesson.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
