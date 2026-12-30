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
  await p.waitForTimeout(2000);
  const btns = await p.getByRole('button').allInnerTexts();
  console.log('BUTTONS:', JSON.stringify(btns.filter(Boolean).map(t=>t.replace(/\s+/g,' ').trim()).slice(0,60)));
  await b.close();
})();
