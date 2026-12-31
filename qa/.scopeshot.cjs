const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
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
  await p.locator('button:has-text("Tutor sessions")').first().dispatchEvent('click');
  await p.waitForTimeout(4000);
  const h = p.getByText('2 · Choose your tutor').first();
  await h.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
  await p.screenshot({ path: process.env.OUT });
  const t = await p.locator('body').innerText();
  console.log((t.match(/Showing tutors who teach[^\n]*/)||[''])[0]);
  console.log('Amina up front:', /From the lessons you can watch[\s\S]{0,200}Amina Bello/.test(t));
  await b.close();
})();
