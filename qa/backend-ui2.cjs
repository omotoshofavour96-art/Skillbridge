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
  await p.getByText('Pathways', { exact: false }).first().click();
  await p.waitForTimeout(1800);

  const previews = p.getByRole('button', { name: /preview roadmap/i });
  const n = await previews.count();
  console.log('ROADMAP BUTTONS:', n);
  for (let i = 0; i < n; i++) {
    await previews.nth(i).click().catch(() => {});
    await p.waitForTimeout(1500);
    const body = await p.content();
    if (/Node\.js|Backend Development/.test(body) && /Pathway Roadmap|Skill tree|Module/i.test(body)) {
      console.log('OPENED BACKEND AT INDEX:', i);
      const row = p.getByText(/Your First Node/i).first();
      console.log('LESSON ROW:', await row.count());
      if (await row.count()) { await row.click(); await p.waitForTimeout(2500); }
      break;
    }
    await p.getByText('Pathways', { exact: false }).first().click().catch(() => {});
    await p.waitForTimeout(1200);
  }
  const c = await p.locator('iframe').count();
  console.log('IFRAMES:', c);
  for (let i = 0; i < c; i++) console.log('  src:', await p.locator('iframe').nth(i).getAttribute('src'));
  await p.screenshot({ path: 'qa/screenshots/99d-backend-lesson.png', fullPage: false });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
