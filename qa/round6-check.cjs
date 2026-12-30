const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
const goPathways = async (p) => {
  const pw = await vis(p.getByText('Pathways', { exact: false }));
  if (pw) { await pw.click().catch(()=>{}); await p.waitForTimeout(1500); }
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.getByRole('tab', { name: /create account/i }).click(); await p.waitForTimeout(600);
  await p.locator('#signup-name').fill('Round Six');
  await p.locator('#signup-email').fill('round6-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click();
  await p.waitForTimeout(6000);

  // complete the 3-step onboarding
  for (let step=0; step<8; step++) {
    const next = await vis(p.getByRole('button', { name: /^continue$|^next$|^finish$|open my|show me|build my/i }));
    if (!next) break;
    if (!(await next.isEnabled().catch(()=>false))) {
      const chips = p.locator('button:not([disabled])');
      for (let j=0;j<await chips.count();j++){
        const t = (await chips.nth(j).innerText().catch(()=>'')).trim();
        if (!t || /^back$|^continue$|^skip/i.test(t)) continue;
        if (!(await chips.nth(j).isVisible().catch(()=>false))) continue;
        await chips.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);
      }
      const cb = await vis(p.locator('input[type="checkbox"]:not(:checked)'));
      if (cb) await cb.check({force:true}).catch(()=>{});
      await p.waitForTimeout(400);
    }
    if (!(await next.isEnabled().catch(()=>false))) { console.log('stuck at onboarding step', step+1); break; }
    await next.click().catch(()=>{}); await p.waitForTimeout(1600);
  }
  const enterBtn = await vis(p.getByRole('button', { name: /enter skillbridge/i }));
  console.log('ENTER FOUND:', !!enterBtn);
  if (enterBtn) { await enterBtn.click().catch(()=>{}); await p.waitForTimeout(3000); }
  await goPathways(p);
  const body = await p.content();
  const names = ['Graphic Design','Frontend Web','Backend Development','Data Analysis & Dashboards','Product & UX','Data Storytelling'];
  console.log('PATHWAYS PRESENT:', names.map(n => `${n.split(' ')[0]}:${body.includes(n)}`).join(' '));
  await p.screenshot({ path: 'qa/screenshots/9F-pathways.png' });

  const checks = [
    ['Data Analysis', /Pivot Tables in Ten Minutes|Clean Before You Analyse/, /Pivot Tables in Ten Minutes/, 'da'],
    ['Data Storytelling', /A Story Is a Decision|Telling Stories in Three Steps/, /A Story Is a Decision/, 'ds'],
  ];
  for (const [label, marker, lessonTitle, shot] of checks) {
    const prev = p.getByRole('button', { name: /preview roadmap|view roadmap|open roadmap|roadmap/i });
    let opened = false;
    for (let i=0;i<await prev.count();i++){
      if (!(await prev.nth(i).isVisible().catch(()=>false))) continue;
      await prev.nth(i).click().catch(()=>{}); await p.waitForTimeout(1400);
      if (await vis(p.getByText(marker))) { opened = true; break; }
      await goPathways(p);
    }
    console.log(label, '| roadmap shows new lessons:', opened);
    if (!opened) continue;
    const t = await vis(p.getByText(lessonTitle));
    if (t) { await t.click().catch(()=>{}); await p.waitForTimeout(1800); }
    const start = await vis(p.getByRole('button', { name: /start lesson|start first lesson|resume lesson|open lesson/i }));
    if (start) { await start.click().catch(()=>{}); await p.waitForTimeout(2800); }
    const ifr = p.locator('iframe');
    console.log('  iframes:', await ifr.count());
    for (let i=0;i<await ifr.count();i++) console.log('  src:', await ifr.nth(i).getAttribute('src'));
    await p.screenshot({ path: 'qa/screenshots/9F-' + shot + '.png' });
    await goPathways(p);
  }
  console.log('ERRORS:', errs.length ? errs.slice(0,4) : 'none');
  await b.close();
})();
