const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const res = await p.goto('https://skillbridge-sigma-three.vercel.app/', { waitUntil: 'networkidle', timeout: 90000 });
  console.log('HTTP:', res.status());
  await p.getByRole('tab', { name: /create account/i }).click(); await p.waitForTimeout(600);
  await p.locator('#signup-name').fill('Live Video');
  await p.locator('#signup-email').fill('live-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(3500);
  for (let i=0;i<6;i++){
    const next = await vis(p.getByRole('button', { name: /continue|next|finish|start|begin|open my|show me|enter|build my/i }));
    if (!next) break;
    if (!(await next.isEnabled().catch(()=>false))) { const cb = await vis(p.locator('input[type="checkbox"]:not(:checked)')); if (cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400); }
    if (!(await next.isEnabled().catch(()=>false))) break;
    await next.click().catch(()=>{}); await p.waitForTimeout(1400);
  }
  await (await vis(p.getByText('Lesson Player', { exact: false })))?.click(); await p.waitForTimeout(3000);
  const n = await p.locator('iframe').count();
  console.log('LIVE IFRAMES:', n);
  for (let i=0;i<n;i++) console.log('  src:', await p.locator('iframe').nth(i).getAttribute('src'));
  await p.screenshot({ path: 'qa/screenshots/9E-live-video.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
