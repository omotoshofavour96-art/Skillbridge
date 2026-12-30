const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.locator('#signin-email').fill('backend-check@skillbridge.test');
  await p.locator('input[type="password"]').first().fill('Bridge2026learn');
  await p.getByRole('button', { name: /^sign in/i }).first().click();
  await p.waitForTimeout(3500);
  await p.getByText('Pathways', { exact: false }).first().click();
  await p.waitForTimeout(1600);
  await p.getByRole('button', { name: /preview roadmap/i }).first().click();
  await p.waitForTimeout(1800);
  const texts = await p.getByRole('button').allInnerTexts();
  console.log('ROADMAP BUTTONS:', JSON.stringify(texts.filter(Boolean).map(t=>t.replace(/\s+/g,' ').trim()).slice(0,40)));
  const node = p.getByText(/Node & npm/i).first();
  console.log('SKILL NODE:', await node.count());
  if (await node.count()) { await node.click(); await p.waitForTimeout(2500); }
  const modLesson = p.getByText(/Server-side Foundations/i).first();
  if (await modLesson.count()) { await modLesson.click().catch(()=>{}); await p.waitForTimeout(2000); }
  console.log('IFRAMES:', await p.locator('iframe').count());
  for (let i = 0; i < await p.locator('iframe').count(); i++) console.log('  src:', await p.locator('iframe').nth(i).getAttribute('src'));
  await p.screenshot({ path: 'qa/screenshots/99e-backend-lesson.png' });
  await b.close();
})();
