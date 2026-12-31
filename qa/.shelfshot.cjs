const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8091/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.waitForTimeout(3500);
  // sign in with the existing learner account
  await p.locator('#signin-email, input[type="email"]').first().fill(process.env.EMAIL);
  await p.locator('input[type="password"]').first().fill('Bridge2026learn');
  const btn = await vis(p.getByRole('button', { name: /^sign in$/i }));
  await btn.click();
  await p.waitForTimeout(6000);
  const openNav = await vis(p.getByRole('button', { name: /open navigation|menu/i }));
  if (openNav) { await openNav.click(); await p.waitForTimeout(900); }
  await p.locator('button:has-text("Tutor sessions")').first().dispatchEvent('click');
  await p.waitForTimeout(4000);
  // scroll the tutor group into view and shoot it
  const heading = p.getByText('From the lessons you can watch').first();
  await heading.scrollIntoViewIfNeeded();
  await p.waitForTimeout(900);
  await p.screenshot({ path: 'qa/screenshots/14D-shelf-tutor-cards.png' });
  const t = await p.locator('body').innerText();
  console.log('CARDS VISIBLE:', /From the lessons you can watch/.test(t), '| TUTOR:', /Amina Bello/.test(t));
  await b.close();
})();
