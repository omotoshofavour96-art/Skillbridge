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
  console.log('SIGNED IN (sidebar visible):', await p.getByText('Overview', { exact: true }).count() > 0);
  await p.getByText('Pathways', { exact: false }).first().click();
  await p.waitForTimeout(2000);
  const card = p.getByText('Backend Development', { exact: false }).first();
  console.log('BACKEND CARD:', await card.count());
  await card.scrollIntoViewIfNeeded().catch(()=>{});
  await card.click();
  await p.waitForTimeout(2500);
  console.log('URL/VIEW TITLE:', (await p.locator('h1').first().innerText()).slice(0,40));
  const lesson = p.getByText(/Your First Node/i).first();
  console.log('LESSON ROW:', await lesson.count());
  if (await lesson.count()) { await lesson.click(); await p.waitForTimeout(2500); }
  console.log('IFRAMES:', await p.locator('iframe').count());
  const src = await p.locator('iframe').first().getAttribute('src').catch(()=>null);
  console.log('SRC:', src);
  await p.screenshot({ path: 'qa/screenshots/99c-backend-lesson.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
