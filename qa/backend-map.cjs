const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.locator('#signin-email').fill('backend-check@skillbridge.test');
  await p.locator('input[type="password"]').first().fill('Bridge2026learn');
  await p.getByRole('button', { name: /^sign in/i }).first().click();
  await p.waitForTimeout(3500);
  await p.getByText('Pathways', { exact: false }).first().click(); await p.waitForTimeout(1500);
  const n = await p.getByRole('button', { name: /preview roadmap/i }).count();
  for (let i = 0; i < n; i++) {
    await p.getByRole('button', { name: /preview roadmap/i }).nth(i).click();
    await p.waitForTimeout(1400);
    const title = await p.locator('h1').first().innerText();
    const txt = (await p.content()).replace(/<[^>]+>/g, ' ');
    console.log(`idx ${i} | ${title.slice(0,40)} | Node lesson: ${/Your First Node\.js/.test(txt)} | GD lesson: ${/Visual Hierarchy/.test(txt)}`);
    await p.getByText('Pathways', { exact: false }).first().click(); await p.waitForTimeout(1100);
  }
  await b.close();
})();
