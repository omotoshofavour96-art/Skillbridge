const { chromium } = require('playwright');
const vis = async (l) => { for (let i=0;i<await l.count();i++) if (await l.nth(i).isVisible().catch(()=>false)) return l.nth(i); return null; };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8091/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3500);
  await p.locator('input[type="email"]').first().fill(process.env.EMAIL);
  await p.locator('input[type="password"]').first().fill('Bridge2026learn');
  await (await vis(p.getByRole('button', { name: /^sign in$/i }))).click();
  await p.waitForTimeout(7000);
  const burger = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
  if (burger) { await burger.click(); await p.waitForTimeout(900); }
  await p.locator('button:has-text("Tutor Studio")').first().dispatchEvent('click');
  await p.waitForTimeout(3000);
  const info = await p.evaluate(() => {
    const sel = document.querySelector('form select');
    return Array.from(sel.querySelectorAll('optgroup')).map(g => `${g.label} → [${Array.from(g.querySelectorAll('option')).map(o=>o.textContent).join(' | ')}]`);
  });
  console.log(info.join('\n'));
  const sw = p.locator('form select').first();
  await sw.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  await p.screenshot({ path: 'qa/screenshots/17D-lock-picker.png' });
  await b.close();
})();
