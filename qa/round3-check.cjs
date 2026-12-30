const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.getByRole('tab', { name: /create account/i }).click(); await p.waitForTimeout(500);
  await p.locator('#signup-name').fill('Round Three');
  await p.locator('#signup-email').fill('round3@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(3000);
  for (let i=0;i<6;i++){
    const next = await vis(p.getByRole('button', { name: /continue|next|finish|start|begin|open my|show me|enter|build my/i }));
    if (!next) break;
    if (!(await next.isEnabled().catch(()=>false))) {
      const cb = await vis(p.locator('input[type="checkbox"]:not(:checked)'));
      if (cb) await cb.check({force:true}).catch(()=>{});
      await p.waitForTimeout(400);
    }
    if (!(await next.isEnabled().catch(()=>false))) break;
    await next.click().catch(()=>{}); await p.waitForTimeout(1300);
  }
  await (await vis(p.getByText('Pathways', { exact: false })))?.click(); await p.waitForTimeout(1600);
  const body = await p.content();
  const names = ['Graphic Design','Frontend Web','Backend Development','Data Analysis & Dashboards','Product & UX','Data Storytelling'];
  console.log('PATHWAYS PRESENT:', names.map(n => `${n.split(' ')[0]}:${body.includes(n)}`).join(' '));
  await p.screenshot({ path: 'qa/screenshots/9C-six-pathways.png' });

  // open Backend roadmap and start its first lesson
  const cards = p.getByText('Backend Development', { exact: false });
  console.log('BACKEND CARD COUNT:', await cards.count());
  const previews = p.getByRole('button', { name: /preview roadmap/i });
  let opened = false;
  for (let i=0;i<await previews.count();i++){
    if (!(await previews.nth(i).isVisible().catch(()=>false))) continue;
    await previews.nth(i).click().catch(()=>{});
    await p.waitForTimeout(1300);
    const nodeVisible = await vis(p.getByText(/Your First Node\.js Server/i));
    if (nodeVisible) { opened = true; break; }
    const back = await vis(p.getByText('Pathways', { exact: false }));
    if (back) { await back.click(); await p.waitForTimeout(1100); }
  }
  console.log('BACKEND ROADMAP OPENED:', opened);
  const start = await vis(p.getByRole('button', { name: /start first lesson|start lesson/i }));
  if (start) { await start.click().catch(()=>{}); await p.waitForTimeout(2600); }
  const ifr = p.locator('iframe');
  console.log('IFRAMES AFTER START:', await ifr.count());
  for (let i=0;i<await ifr.count();i++) console.log('  src:', await ifr.nth(i).getAttribute('src'));
  await p.screenshot({ path: 'qa/screenshots/9D-backend-playing.png' });
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
