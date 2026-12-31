const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:8091/', { waitUntil: 'networkidle', timeout: 60000 });
  for (let i=0;i<20;i++){ if (await p.locator('#signup-name').count()) break;
    const ca = await vis(p.getByRole('button', { name: /create account/i })) || await vis(p.getByText(/^Create account$/i));
    if (ca) { await ca.click().catch(()=>{}); await p.waitForTimeout(900); continue; } await p.waitForTimeout(1000); }
  await p.waitForTimeout(800);
  const t = await p.locator('body').innerText();
  console.log('OPTIONS:', ['I am here to learn', 'I teach or tutor', 'I run a workspace', 'Administrator'].filter(x=>t.includes(x)).join(' / '));
  console.log('MENTOR COUNT:', (t.match(/mentor/gi)||[]).length);
  await p.screenshot({ path: 'qa/screenshots/13D-naming-signup.png', fullPage: false });
  await b.close();
})();
