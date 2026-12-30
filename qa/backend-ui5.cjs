const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.locator('#signin-email').fill('backend-check@skillbridge.test');
  await p.locator('input[type="password"]').first().fill('Bridge2026learn');
  await p.getByRole('button', { name: /^sign in/i }).first().click();
  await p.waitForTimeout(3500);
  await p.getByText('Pathways', { exact: false }).first().click(); await p.waitForTimeout(1600);
  await p.getByRole('button', { name: /preview roadmap/i }).first().click(); await p.waitForTimeout(1600);
  const save = p.getByRole('button', { name: /save to my pathways|join free/i }).first();
  console.log('SAVE BUTTON:', await save.count());
  if (await save.count()) { await save.click(); await p.waitForTimeout(2200); }
  await p.getByText('Lesson Player', { exact: false }).first().click(); await p.waitForTimeout(2800);
  const n = await p.locator('iframe').count();
  console.log('IFRAMES:', n);
  for (let i = 0; i < n; i++) console.log('  src:', await p.locator('iframe').nth(i).getAttribute('src'));
  const h = await p.locator('h1').first().innerText();
  const sub = await p.locator('h2').first().innerText().catch(()=>'');
  console.log('H1:', h.slice(0,50), '| H2:', sub.slice(0,50));
  await p.screenshot({ path: 'qa/screenshots/99g-backend-lesson.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
