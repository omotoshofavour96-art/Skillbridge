const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, storageState: 'qa/.admin-state.json' });
  const p = await ctx.newPage();
  await p.goto(process.env.APP_URL || 'http://127.0.0.1:8091/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(7000);
  console.log('BODY:', (await p.locator('body').innerText()).replace(/\n+/g, ' / ').slice(0, 500));
  const btns = await p.locator('button').allInnerTexts();
  console.log('BUTTONS:', JSON.stringify(btns.map(t=>t.trim()).filter(Boolean).slice(0,30)));
  await b.close();
})();
