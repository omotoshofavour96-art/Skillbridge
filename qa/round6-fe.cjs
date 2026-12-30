const { chromium } = require('playwright');
const vis = async (loc) => { for (let i=0;i<await loc.count();i++) if (await loc.nth(i).isVisible().catch(()=>false)) return loc.nth(i); return null; };
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const errs=[]; p.on('pageerror', e=>errs.push(String(e)));
  await p.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle', timeout: 60000 });
  await p.getByRole('tab', { name: /create account/i }).click(); await p.waitForTimeout(600);
  await p.locator('#signup-name').fill('Round Six FE');
  await p.locator('#signup-email').fill('r6fe-' + Date.now() + '@skillbridge.test');
  await p.locator('#signup-password').fill('Bridge2026learn');
  await (await vis(p.getByText(/I am here to learn/i)))?.click();
  const boxes = p.locator('input[type="checkbox"]');
  for (let i=0;i<await boxes.count();i++) await boxes.nth(i).check({force:true}).catch(()=>{});
  await p.getByRole('button', { name: /create free account/i }).click(); await p.waitForTimeout(6000);
  for (let s=0;s<8;s++){ const n=await vis(p.getByRole('button',{name:/^continue$|^next$|^finish$|open my|show me|build my/i})); if(!n) break;
    if(!(await n.isEnabled().catch(()=>false))){ const c=p.locator('button:not([disabled])'); for(let j=0;j<await c.count();j++){ const t=(await c.nth(j).innerText().catch(()=>'')).trim(); if(!t||/^back$|^continue$|^skip/i.test(t))continue; if(!(await c.nth(j).isVisible().catch(()=>false)))continue; await c.nth(j).click().catch(()=>{}); await p.waitForTimeout(300);} const cb=await vis(p.locator('input[type="checkbox"]:not(:checked)')); if(cb) await cb.check({force:true}).catch(()=>{}); await p.waitForTimeout(400);} 
    if(!(await n.isEnabled().catch(()=>false))) break; await n.click().catch(()=>{}); await p.waitForTimeout(1600); }
  const enter = await vis(p.getByRole('button', { name: /enter skillbridge/i })); if (enter) { await enter.click(); await p.waitForTimeout(3000); }
  const pw = await vis(p.getByText('Pathways', { exact: false })); if (pw) { await pw.click(); await p.waitForTimeout(1800); }
  const prev = p.getByRole('button', { name: /preview roadmap/i });
  let found=false;
  for (let i=0;i<await prev.count();i++){
    if (!(await prev.nth(i).isVisible().catch(()=>false))) continue;
    await prev.nth(i).click().catch(()=>{}); await p.waitForTimeout(1400);
    if (await vis(p.getByText(/Flexbox & Grid That Behave/))) { found=true; break; }
    const back = await vis(p.getByText('Pathways', { exact: false })); if (back) { await back.click(); await p.waitForTimeout(1300); }
  }
  console.log('FRONTEND ROADMAP:', found);
  if (found) {
    const join = await vis(p.getByRole('button', { name: /join free|save to my pathways|enrol|enroll/i }));
    if (join) { await join.click().catch(()=>{}); await p.waitForTimeout(2500); console.log('JOINED:', true); }
    const player = await vis(p.getByText('Lesson Player', { exact: false }));
    if (player) { await player.click().catch(()=>{}); await p.waitForTimeout(2500); }
    for (const n of [4,5,6]) {
      const tab = await vis(p.getByText('Lesson'+n, { exact: false }));
      if (!tab) continue;
      await tab.click().catch(()=>{}); await p.waitForTimeout(2200);
      const t = await p.locator('h1, h2').first().innerText().catch(()=>'');
      const ifr = p.locator('iframe');
      console.log('Lesson'+n, '->', t.trim().slice(0,46), '| iframes:', await ifr.count(), await (ifr.count()? ifr.first().getAttribute('src') : Promise.resolve('')));
    }
    const ifr = p.locator('iframe');
    console.log('IFRAMES:', await ifr.count());
    for (let i=0;i<await ifr.count();i++) console.log('  src:', await ifr.nth(i).getAttribute('src'));
    await p.screenshot({ path: 'qa/screenshots/9G-fe-flexbox.png' });
  }
  console.log('ERRORS:', errs.length ? errs.slice(0,3) : 'none');
  await b.close();
})();
