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
  await p.getByRole('button', { name: /search lessons/i }).first().click();
  await p.waitForTimeout(800);
  const input = p.locator('input[type="search"], input[placeholder*="Search" i]').first();
  await input.fill('Node.js');
  await p.waitForTimeout(1200);
  await p.screenshot({ path: 'qa/screenshots/9A-search.png' });
  const result = p.getByText(/Your First Node\.js Server/i).last();
  console.log('SEARCH RESULT FOUND:', await result.count());
  if (await result.count()) { await result.click(); await p.waitForTimeout(2500); }
  const n = await p.locator('iframe').count();
  console.log('IFRAMES:', n);
  for (let i = 0; i < n; i++) console.log('  src:', await p.locator('iframe').nth(i).getAttribute('src'));
  console.log('H2:', (await p.locator('h2').first().innerText().catch(()=>'')).slice(0,50));
  await p.screenshot({ path: 'qa/screenshots/9B-backend-lesson.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
